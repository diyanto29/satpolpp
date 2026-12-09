import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:permission_handler/permission_handler.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/utils/haversine.dart';
import '../../auth/providers/auth_provider.dart';
import '../providers/report_provider.dart';
import '../services/ai_report_service.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] FORMULIR LAPORAN KEGIATAN BERBASIS AI & GEOFENCING
// ============================================================================
// Fitur Utama:
// 1. Pelaporan Suara Otomatis (Speech-to-Text id_ID + Groq LLM Llama 3.3 70B)
//    dengan tahap pemeriksaan draf oleh petugas sebelum dikirim.
// 2. Pencatatan Metrik Pengujian Bab 4 (Waktu pelaporan manual vs AI,
//    transkrip mentah untuk hitung WER, latensi LLM, & kelengkapan draf).
// 3. Evaluasi Geofencing Target Tilok Multi-Radius (30m/50m/100m/150m)
//    via Formula Haversine + Deteksi Fake GPS (isMocked).
// 4. Kamera In-App Langsung dengan Watermark NIP, Waktu WIB & Koordinat GPS.
class CreateReportScreen extends ConsumerStatefulWidget {
  const CreateReportScreen({super.key});

  @override
  ConsumerState<CreateReportScreen> createState() => _CreateReportScreenState();
}

class _CreateReportScreenState extends ConsumerState<CreateReportScreen> {
  final _formKey = GlobalKey<FormState>();
  final Stopwatch _reportStopwatch = Stopwatch();

  // Native Android Speech-to-Text Channel & AI Draft State
  static const MethodChannel _speechChannel =
      MethodChannel('com.satpolpp.indramayu/speech');
  bool _isListening = false;
  bool _isGeneratingDraft = false;
  bool _usedVoiceAi = false;
  String _rawTranscript = '';
  AiReportDraftResult? _lastAiResult;
  String? _aiError;

  // Geofencing Multi-Radius Evaluation State (Poin 3 Dosen)
  int _selectedTestRadius = 100;
  static const List<int> _testRadiusOptions = [30, 50, 100, 150];
  static const List<Map<String, dynamic>> _tilokPoints = [
    {'name': 'Tilok 1: Taman Cimanuk', 'lat': -6.326800, 'lng': 108.324200},
    {'name': 'Tilok 2: Pasar Baru Indramayu', 'lat': -6.329100, 'lng': 108.325500},
    {'name': 'Tilok 3: Bundaran Simpang Lima', 'lat': -6.341700, 'lng': 108.329800},
    {'name': 'Tilok 4: Alun-Alun Indramayu', 'lat': -6.326100, 'lng': 108.322100},
  ];

  final TextEditingController _locationController =
      TextEditingController(text: 'Pasar Baru Indramayu (Jl. Sudirman)');
  final TextEditingController _descController = TextEditingController();
  final TextEditingController _actionController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _reportStopwatch.start();
    _speechChannel.setMethodCallHandler(_handleSpeechCallback);
  }

  Future<void> _handleSpeechCallback(MethodCall call) async {
    if (!mounted) return;
    switch (call.method) {
      case 'onPartialResult':
      case 'onResult':
        final text = (call.arguments ?? '').toString();
        setState(() {
          if (text.isNotEmpty) _rawTranscript = text;
          if (call.method == 'onResult') _isListening = false;
        });
        break;
      case 'onDone':
        setState(() => _isListening = false);
        break;
      case 'onError':
        setState(() {
          _isListening = false;
          _aiError = (call.arguments ?? 'Gagal mengenali suara.').toString();
        });
        break;
    }
  }

  Future<void> _startVoiceListening() async {
    if (_isListening || _isGeneratingDraft) return;
    HapticFeedback.mediumImpact();
    setState(() => _aiError = null);

    final micStatus = await Permission.microphone.request();
    if (!micStatus.isGranted) {
      setState(() {
        _aiError = 'Izin mikrofon diperlukan untuk merekam laporan suara.';
      });
      return;
    }

    setState(() {
      _isListening = true;
      _rawTranscript = '';
    });

    try {
      await _speechChannel.invokeMethod('startListening', {'locale': 'id-ID'});
    } on PlatformException catch (e) {
      if (!mounted) return;
      setState(() {
        _isListening = false;
        _aiError = e.message ?? 'Layanan Speech-to-Text tidak tersedia.';
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _isListening = false;
        _aiError = 'Gagal memulai mikrofon: $e';
      });
    }
  }

  Future<void> _stopVoiceListening() async {
    if (!_isListening) return;
    HapticFeedback.lightImpact();
    try {
      await _speechChannel.invokeMethod('stopListening');
    } catch (_) {}
    if (mounted) {
      setState(() => _isListening = false);
    }
  }

  Future<void> _toggleVoiceListening() async {
    if (_isListening) {
      await _stopVoiceListening();
    } else {
      await _startVoiceListening();
    }
  }

  Future<void> _generateDraftWithGroq() async {
    if (_rawTranscript.trim().isEmpty) {
      setState(() {
        _aiError = 'Rekam suara terlebih dahulu sebelum menyusun draf AI.';
      });
      return;
    }

    if (_isListening) {
      try {
        await _speechChannel.invokeMethod('stopListening');
      } catch (_) {}
      setState(() => _isListening = false);
    }

    HapticFeedback.lightImpact();
    setState(() {
      _isGeneratingDraft = true;
      _aiError = null;
    });

    try {
      final result = await AiReportService.generateStructuredDraft(
        transcript: _rawTranscript,
      );
      if (!mounted) return;

      setState(() {
        _lastAiResult = result;
        _usedVoiceAi = true;
        if (result.locationName.isNotEmpty) {
          _locationController.text = result.locationName;
        }
        _descController.text = result.description;
        if (result.actionTaken.isNotEmpty) {
          _actionController.text = result.actionTaken;
        }
        _isGeneratingDraft = false;
      });

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          backgroundColor: AppColors.success,
          content: Text(
            '✓ Draf AI disusun dalam ${result.llmMs} ms (Kelengkapan ${result.completenessScore}%). Silakan periksa sebelum mengirim.',
          ),
        ),
      );
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _isGeneratingDraft = false;
        _aiError = e.toString().replaceFirst('Exception: ', '');
      });
    }
  }

  Map<String, dynamic> _evaluateNearestTilok(double lat, double lng) {
    Map<String, dynamic> nearest = _tilokPoints.first;
    double minDist = double.infinity;

    for (final tilok in _tilokPoints) {
      final d = Haversine.calculateDistance(
        startLatitude: lat,
        startLongitude: lng,
        endLatitude: tilok['lat'] as double,
        endLongitude: tilok['lng'] as double,
      );
      if (d < minDist) {
        minDist = d;
        nearest = tilok;
      }
    }

    return {
      'name': nearest['name'] as String,
      'distance': minDist,
      'isInside': minDist <= _selectedTestRadius,
    };
  }

  Future<void> _showAiConfigDialog() async {
    final currentUrl = await AiReportService.getSavedServerUrl();
    final currentKey = await AiReportService.getSavedGroqKey();
    if (!mounted) return;

    final urlCtrl = TextEditingController(text: currentUrl);
    final keyCtrl = TextEditingController(text: currentKey);

    await showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Text(
          'Pengaturan Koneksi AI (Groq)',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900),
        ),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Isi Groq API Key (gsk_...) agar HP langsung memanggil Groq AI di mana saja (WiFi/4G), atau kosongkan untuk memakai server Web Admin.',
                style: TextStyle(fontSize: 11, color: AppColors.textSecondary, height: 1.4),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: keyCtrl,
                obscureText: true,
                decoration: const InputDecoration(
                  labelText: 'Groq API Key (Opsional - Direct)',
                  hintText: 'gsk_...',
                ),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: urlCtrl,
                decoration: const InputDecoration(
                  labelText: 'URL Server Web Admin (Fallback)',
                  hintText: 'https://satpolpp.darmayutech.my.id',
                ),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Batal'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.primaryYellow,
              foregroundColor: AppColors.primaryDark,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            onPressed: () async {
              await AiReportService.saveSettings(
                serverUrl: urlCtrl.text,
                groqApiKey: keyCtrl.text,
              );
              if (ctx.mounted) Navigator.pop(ctx);
              if (mounted) {
                setState(() => _aiError = null);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    backgroundColor: AppColors.success,
                    content: Text('✓ Pengaturan koneksi AI disimpan.'),
                  ),
                );
              }
            },
            child: const Text('Simpan'),
          ),
        ],
      ),
    );
  }

  @override
  void dispose() {
    _reportStopwatch.stop();
    _speechChannel.setMethodCallHandler(null);
    _locationController.dispose();
    _descController.dispose();
    _actionController.dispose();
    super.dispose();
  }

  void _handleSubmit() async {
    if (!_formKey.currentState!.validate()) return;

    final reportState = ref.read(createReportProvider);
    if (reportState.photoFile == null) {
      HapticFeedback.heavyImpact();
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          backgroundColor: AppColors.danger,
          content: Text('Wajib mengambil foto dokumentasi langsung dari kamera lapangan!'),
        ),
      );
      return;
    }

    _reportStopwatch.stop();
    final elapsedSeconds = _reportStopwatch.elapsed.inSeconds;

    HapticFeedback.mediumImpact();
    final success = await ref.read(createReportProvider.notifier).submitReport(
          category: 'patroli_rutin',
          locationName: _locationController.text,
          description: _descController.text,
          actionTaken: _actionController.text,
        );

    if (success && mounted) {
      HapticFeedback.heavyImpact();
      final methodLabel = _usedVoiceAi ? 'Suara + Groq LLM' : 'Ketik Manual';
      final evalSummary =
          'Metode: $methodLabel | Durasi: ${elapsedSeconds}s | Kata STT: ${_lastAiResult?.wordCount ?? 0} | LLM: ${_lastAiResult?.llmMs ?? 0}ms | Kelengkapan: ${_lastAiResult?.completenessScore ?? 100}% | Transkrip: $_rawTranscript';

      showDialog(
        context: context,
        barrierDismissible: false,
        builder: (ctx) => AlertDialog(
          backgroundColor: Colors.white,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
          title: const Row(
            children: [
              Icon(Icons.check_circle_rounded, color: AppColors.success, size: 28),
              SizedBox(width: 10),
              Text(
                'Laporan Terkirim!',
                style: TextStyle(fontWeight: FontWeight.w900, fontSize: 17),
              ),
            ],
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Laporan patroli beserta foto ber-watermark GPS autentik berhasil dikirim ke Command Center.',
                style: TextStyle(fontSize: 13, color: AppColors.textSecondary, height: 1.4),
              ),
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppColors.surfaceSubtle,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: AppColors.borderLight),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'RINGKASAN METRIK PENGUJIAN',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w900,
                        color: AppColors.textMuted,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Metode: $methodLabel\nWaktu Pelaporan: $elapsedSeconds detik${_usedVoiceAi ? "\nLatensi LLM: ${_lastAiResult?.llmMs ?? 0} ms • Kelengkapan: ${_lastAiResult?.completenessScore ?? 100}%" : ""}',
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textPrimary,
                        height: 1.4,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          actions: [
            TextButton.icon(
              onPressed: () {
                Clipboard.setData(ClipboardData(text: evalSummary));
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    backgroundColor: AppColors.info,
                    content: Text('✓ Metrik pengujian disalin ke clipboard (siap untuk Bab 4).'),
                  ),
                );
              },
              icon: const Icon(Icons.copy_rounded, size: 15),
              label: const Text('Salin Metrik'),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primaryYellow,
                foregroundColor: AppColors.primaryDark,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              onPressed: () {
                Navigator.pop(ctx);
                context.pop();
              },
              child: const Text('Selesai'),
            ),
          ],
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final reportState = ref.watch(createReportProvider);
    final user = ref.watch(authProvider).user;
    final photoLoc = reportState.photoLocation;
    final geofenceEval = photoLoc != null
        ? _evaluateNearestTilok(photoLoc.latitude, photoLoc.longitude)
        : null;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Buat Laporan Patroli Lapangan'),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // =============================================================
                // 0. PELAPORAN SUARA OTOMATIS (SPEECH-TO-TEXT + GROQ LLM)
                // =============================================================
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppColors.primaryDark,
                    borderRadius: BorderRadius.circular(24),
                    boxShadow: AppColors.cardShadow,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            width: 38,
                            height: 38,
                            decoration: BoxDecoration(
                              color: AppColors.primaryYellow,
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: const Icon(
                              Icons.auto_awesome_rounded,
                              color: AppColors.primaryDark,
                              size: 20,
                            ),
                          ),
                          const SizedBox(width: 12),
                          const Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'PELAPORAN SUARA OTOMATIS (AI)',
                                  style: TextStyle(
                                    color: AppColors.primaryYellow,
                                    fontSize: 10,
                                    fontWeight: FontWeight.w900,
                                    letterSpacing: 0.6,
                                  ),
                                ),
                                Text(
                                  'Speech-to-Text + Groq LLM',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 14,
                                    fontWeight: FontWeight.w900,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          IconButton(
                            onPressed: _showAiConfigDialog,
                            icon: const Icon(
                              Icons.settings_rounded,
                              color: Colors.white70,
                              size: 20,
                            ),
                            tooltip: 'Pengaturan Koneksi AI',
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      const Text(
                        'Rekam kronologi patroli secara lisan. Sistem akan mengubah suara menjadi teks dan menyusun draf terstruktur untuk Anda periksa sebelum dikirim.',
                        style: TextStyle(
                          color: Colors.white70,
                          fontSize: 11,
                          height: 1.35,
                        ),
                      ),
                      const SizedBox(height: 12),

                      // Kotak Transkrip Mentah (untuk transparansi & uji WER)
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.08),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: _isListening
                                ? AppColors.primaryYellow
                                : Colors.white.withValues(alpha: 0.15),
                          ),
                        ),
                        child: Text(
                          _rawTranscript.isNotEmpty
                              ? _rawTranscript
                              : (_isListening
                                  ? 'Mendengarkan suara Anda (Bahasa Indonesia)...'
                                  : 'Belum ada rekaman suara. Tekan tombol Rekam Suara di bawah.'),
                          style: TextStyle(
                            color: _rawTranscript.isNotEmpty
                                ? Colors.white
                                : Colors.white60,
                            fontSize: 12,
                            fontStyle: _rawTranscript.isEmpty
                                ? FontStyle.italic
                                : FontStyle.normal,
                            height: 1.4,
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),

                      // Tombol Tahan untuk Bicara (Push-to-Talk) & Susun Draf LLM
                      Row(
                        children: [
                          Expanded(
                            child: GestureDetector(
                              onLongPressStart: (_) => _startVoiceListening(),
                              onLongPressEnd: (_) => _stopVoiceListening(),
                              onLongPressCancel: () => _stopVoiceListening(),
                              onTap: _isGeneratingDraft
                                  ? null
                                  : _toggleVoiceListening,
                              child: AnimatedContainer(
                                duration: const Duration(milliseconds: 150),
                                padding: const EdgeInsets.symmetric(
                                  vertical: 12,
                                  horizontal: 10,
                                ),
                                decoration: BoxDecoration(
                                  color: _isListening
                                      ? AppColors.danger
                                      : AppColors.primaryYellow,
                                  borderRadius: BorderRadius.circular(14),
                                  boxShadow: _isListening
                                      ? [
                                          BoxShadow(
                                            color: AppColors.danger.withValues(
                                              alpha: 0.45,
                                            ),
                                            blurRadius: 12,
                                            offset: const Offset(0, 3),
                                          ),
                                        ]
                                      : null,
                                ),
                                child: Row(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    Icon(
                                      _isListening
                                          ? Icons.graphic_eq_rounded
                                          : Icons.mic_rounded,
                                      size: 18,
                                      color: _isListening
                                          ? Colors.white
                                          : AppColors.primaryDark,
                                    ),
                                    const SizedBox(width: 6),
                                    Flexible(
                                      child: Text(
                                        _isListening
                                            ? 'Lepas Selesai'
                                            : 'Tahan Bicara',
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: TextStyle(
                                          fontSize: 12,
                                          fontWeight: FontWeight.w900,
                                          color: _isListening
                                              ? Colors.white
                                              : AppColors.primaryDark,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: ElevatedButton.icon(
                              onPressed: (_rawTranscript.trim().isEmpty ||
                                      _isGeneratingDraft)
                                  ? null
                                  : _generateDraftWithGroq,
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Colors.white,
                                foregroundColor: AppColors.primaryDark,
                                disabledBackgroundColor: Colors.white24,
                                disabledForegroundColor: Colors.white54,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(14),
                                ),
                                padding: const EdgeInsets.symmetric(vertical: 12),
                              ),
                              icon: _isGeneratingDraft
                                  ? const SizedBox(
                                      width: 14,
                                      height: 14,
                                      child: CircularProgressIndicator(
                                        strokeWidth: 2,
                                        color: AppColors.primaryDark,
                                      ),
                                    )
                                  : const Icon(Icons.auto_fix_high_rounded, size: 18),
                              label: Text(
                                _isGeneratingDraft ? 'Menyusun...' : 'Susun Draf AI',
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w900,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),

                      if (_aiError != null) ...[
                        const SizedBox(height: 10),
                        Text(
                          _aiError!,
                          style: const TextStyle(
                            color: Color(0xFFFCA5A5),
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],

                      if (_lastAiResult != null) ...[
                        const SizedBox(height: 10),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 8,
                          ),
                          decoration: BoxDecoration(
                            color: AppColors.success.withValues(alpha: 0.18),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: AppColors.success.withValues(alpha: 0.5),
                            ),
                          ),
                          child: Row(
                            children: [
                              const Icon(
                                Icons.fact_check_rounded,
                                color: Color(0xFF6EE7B7),
                                size: 16,
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  'Draf AI siap (${_lastAiResult!.llmMs}ms • ${_lastAiResult!.wordCount} kata • Kelengkapan ${_lastAiResult!.completenessScore}%). Periksa kolom di bawah sebelum kirim.',
                                  style: const TextStyle(
                                    color: Color(0xFFD1FAE5),
                                    fontSize: 10,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ],
                  ),
                ),

                const SizedBox(height: 20),

                // =============================================================
                // 1. IN-APP CAMERA SECTION WITH WATERMARK
                // =============================================================
                const Text(
                  'FOTO BUKTI DOKUMENTASI (KAMERA LANGSUNG)',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w900,
                    letterSpacing: 0.8,
                    color: AppColors.textSecondary,
                  ),
                ),
                const SizedBox(height: 8),

                GestureDetector(
                  onTap: () {
                    HapticFeedback.lightImpact();
                    ref.read(createReportProvider.notifier).capturePhotoFromCamera();
                  },
                  child: Container(
                    height: 240,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(24),
                      border: Border.all(
                        color: reportState.photoFile != null
                            ? AppColors.success
                            : AppColors.border,
                        width: reportState.photoFile != null ? 2 : 1,
                      ),
                      boxShadow: AppColors.cardShadow,
                    ),
                    clipBehavior: Clip.antiAlias,
                    child: reportState.photoFile != null
                        ? Stack(
                            fit: StackFit.expand,
                            children: [
                              Image.file(
                                reportState.photoFile!,
                                fit: BoxFit.cover,
                              ),
                              Positioned(
                                bottom: 0,
                                left: 0,
                                right: 0,
                                child: Container(
                                  padding: const EdgeInsets.all(12),
                                  color: Colors.black.withOpacity(0.8),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      const Row(
                                        children: [
                                          Icon(Icons.shield_rounded, color: AppColors.primaryYellow, size: 14),
                                          SizedBox(width: 4),
                                          Text(
                                            'SATPOL PP KABUPATEN INDRAMAYU',
                                            style: TextStyle(
                                              color: AppColors.primaryYellow,
                                              fontSize: 10,
                                              fontWeight: FontWeight.w900,
                                              letterSpacing: 0.8,
                                            ),
                                          ),
                                        ],
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        'Petugas: ${user?.name ?? "Anggota Dinas"} (NIP: ${user?.nip ?? "-"})',
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontSize: 10,
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                                      Text(
                                        'Waktu: ${DateFormat("dd/MM/yyyy HH:mm:ss").format(reportState.photoTimestamp ?? DateTime.now())} WIB',
                                        style: const TextStyle(
                                          color: Colors.white70,
                                          fontSize: 9,
                                          fontFamily: 'monospace',
                                        ),
                                      ),
                                      if (photoLoc != null)
                                        Text(
                                          'Koordinat GPS: ${photoLoc.latitude.toStringAsFixed(6)}, ${photoLoc.longitude.toStringAsFixed(6)} (±${photoLoc.accuracy.toStringAsFixed(1)}m)',
                                          style: const TextStyle(
                                            color: Colors.white70,
                                            fontSize: 9,
                                            fontFamily: 'monospace',
                                          ),
                                        ),
                                    ],
                                  ),
                                ),
                              ),
                              Positioned(
                                top: 12,
                                right: 12,
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                  decoration: BoxDecoration(
                                    color: Colors.black.withOpacity(0.65),
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: const Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(Icons.camera_alt, color: Colors.white, size: 14),
                                      SizedBox(width: 4),
                                      Text(
                                        'Ambil Ulang',
                                        style: TextStyle(
                                          color: Colors.white,
                                          fontSize: 11,
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          )
                        : Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Container(
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: AppColors.primaryYellow.withOpacity(0.2),
                                  shape: BoxShape.circle,
                                ),
                                child: const Icon(
                                  Icons.camera_alt_rounded,
                                  size: 38,
                                  color: AppColors.primaryDark,
                                ),
                              ),
                              const SizedBox(height: 12),
                              const Text(
                                'Buka Kamera Lapangan',
                                style: TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.w900,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                              const SizedBox(height: 4),
                              const Text(
                                'Watermark NIP, Waktu & GPS otomatis disematkan langsung',
                                style: TextStyle(
                                  fontSize: 11,
                                  color: AppColors.textMuted,
                                ),
                              ),
                            ],
                          ),
                  ),
                ),

                const SizedBox(height: 8),

                OutlinedButton.icon(
                  onPressed: () {
                    HapticFeedback.lightImpact();
                    ref.read(createReportProvider.notifier).setSamplePhotoForDemo();
                  },
                  icon: const Icon(Icons.add_photo_alternate_outlined, size: 16),
                  label: const Text('🧪 Gunakan Foto Simulasi Uji Coba (Demo Sidang)'),
                  style: OutlinedButton.styleFrom(
                    backgroundColor: Colors.white,
                    side: const BorderSide(color: AppColors.border),
                    minimumSize: const Size.fromHeight(40),
                    textStyle: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700),
                  ),
                ),

                // =============================================================
                // 1.5. EVALUASI GEOFENCING TILOK MULTI-RADIUS & ANTI-FAKE GPS
                // =============================================================
                if (geofenceEval != null && photoLoc != null) ...[
                  const SizedBox(height: 14),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(
                        color: (geofenceEval['isInside'] as bool)
                            ? AppColors.success.withValues(alpha: 0.5)
                            : AppColors.warning.withValues(alpha: 0.6),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            const Text(
                              'VALIDASI GEOFENCING TILOK',
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w900,
                                color: AppColors.textMuted,
                                letterSpacing: 0.5,
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 8,
                                vertical: 2,
                              ),
                              decoration: BoxDecoration(
                                color: photoLoc.isMocked
                                    ? AppColors.dangerBg
                                    : AppColors.successBg,
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                photoLoc.isMocked
                                    ? 'FAKE GPS TERDETEKSI'
                                    : 'GPS ASLI (±${photoLoc.accuracy.toStringAsFixed(1)}m)',
                                style: TextStyle(
                                  fontSize: 9,
                                  fontWeight: FontWeight.w900,
                                  color: photoLoc.isMocked
                                      ? AppColors.danger
                                      : AppColors.success,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(
                          '${geofenceEval['name']} • Jarak: ${(geofenceEval['distance'] as double).toStringAsFixed(1)} m',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w800,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          (geofenceEval['isInside'] as bool)
                              ? '✓ Berada di dalam radius geofencing ≤ $_selectedTestRadius m'
                              : '⚠ Di luar radius geofencing $_selectedTestRadius m (tercatat sebagai patroli luar tilok)',
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: (geofenceEval['isInside'] as bool)
                                ? AppColors.success
                                : AppColors.warning,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Wrap(
                          spacing: 6,
                          children: _testRadiusOptions.map((r) {
                            final selected = _selectedTestRadius == r;
                            return ChoiceChip(
                              label: Text('R ${r}m'),
                              selected: selected,
                              visualDensity: VisualDensity.compact,
                              selectedColor: AppColors.primaryYellow,
                              labelStyle: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w800,
                                color: selected
                                    ? AppColors.primaryDark
                                    : AppColors.textSecondary,
                              ),
                              onSelected: (v) {
                                if (v) setState(() => _selectedTestRadius = r);
                              },
                            );
                          }).toList(),
                        ),
                      ],
                    ),
                  ),
                ],

                const SizedBox(height: 20),

                // 2. Lokasi Kejadian / Tilok
                TextFormField(
                  controller: _locationController,
                  decoration: const InputDecoration(
                    labelText: 'Lokasi Kejadian / Tilok Sasaran *',
                    hintText: 'Contoh: Depan Pasar Mambo Jl. Ahmad Yani',
                    prefixIcon: Icon(Icons.pin_drop_outlined),
                  ),
                  validator: (v) => v == null || v.isEmpty ? 'Lokasi wajib diisi' : null,
                ),

                const SizedBox(height: 14),

                // 4. Uraian Kejadian / Temuan Lapangan
                TextFormField(
                  controller: _descController,
                  maxLines: 3,
                  decoration: const InputDecoration(
                    labelText: 'Uraian Temuan / Kejadian Lapangan *',
                    hintText: 'Jelaskan kronologi patroli atau ketertiban umum (atau gunakan Rekam Suara AI)...',
                    alignLabelWithHint: true,
                  ),
                  validator: (v) => v == null || v.isEmpty ? 'Uraian kejadian wajib diisi' : null,
                ),

                const SizedBox(height: 14),

                // 5. Tindakan yang Diambil
                TextFormField(
                  controller: _actionController,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Tindakan yang Diambil Petugas *',
                    hintText: 'Contoh: Diberikan imbauan persuasif dan penataan area...',
                    alignLabelWithHint: true,
                  ),
                  validator: (v) => v == null || v.isEmpty ? 'Tindakan penanganan wajib diisi' : null,
                ),

                const SizedBox(height: 24),

                if (reportState.errorMessage != null) ...[
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AppColors.dangerBg,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppColors.danger.withOpacity(0.3)),
                    ),
                    child: Text(
                      reportState.errorMessage!,
                      style: const TextStyle(
                        fontSize: 11,
                        color: AppColors.danger,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                ],

                // 6. Tombol Kirim Laporan ke Markas
                ElevatedButton(
                  onPressed: reportState.isLoading ? null : _handleSubmit,
                  child: reportState.isLoading
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2.5,
                            valueColor: AlwaysStoppedAnimation<Color>(AppColors.primaryDark),
                          ),
                        )
                      : const Text('Kirim Laporan ke Command Center'),
                ),
                const SizedBox(height: 16),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
