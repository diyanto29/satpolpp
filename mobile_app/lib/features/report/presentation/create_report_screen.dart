import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../auth/providers/auth_provider.dart';
import '../providers/report_provider.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] FORMULIR LAPORAN KEGIATAN & KAMERA GEOTAGGING
// ============================================================================
// Fitur:
// 1. Pengambilan Foto In-App Camera Langsung (Anti-Manipulasi Galeri)
// 2. Watermark Resmi (Instansi, NIP, Tanggal, Jam WIB, Koordinat GPS)
// 3. Kategori Penindakan Perda Terstruktur
// 4. Sinkronisasi Data ke Supabase Storage & PostgreSQL
class CreateReportScreen extends ConsumerStatefulWidget {
  const CreateReportScreen({super.key});

  @override
  ConsumerState<CreateReportScreen> createState() => _CreateReportScreenState();
}

class _CreateReportScreenState extends ConsumerState<CreateReportScreen> {
  final _formKey = GlobalKey<FormState>();

  String _selectedCategory = 'penertiban_pkl';
  final TextEditingController _locationController =
      TextEditingController(text: 'Pasar Baru Indramayu (Jl. Sudirman)');
  final TextEditingController _reportedPersonController = TextEditingController();
  final TextEditingController _reportedPhoneController = TextEditingController();
  final TextEditingController _descController = TextEditingController();
  final TextEditingController _actionController = TextEditingController();

  final Map<String, Map<String, dynamic>> _categories = {
    'penertiban_pkl': {
      'label': 'Penertiban PKL',
      'icon': Icons.storefront_rounded,
      'color': AppColors.warning,
    },
    'patroli_rutin': {
      'label': 'Patroli Rutin Wilayah',
      'icon': Icons.security_rounded,
      'color': AppColors.info,
    },
    'trantibum': {
      'label': 'Gangguan Trantibum',
      'icon': Icons.warning_amber_rounded,
      'color': AppColors.danger,
    },
    'miras_asusila': {
      'label': 'Penertiban Miras & Asusila',
      'icon': Icons.no_drinks_rounded,
      'color': AppColors.purple,
    },
    'pengamanan_giat': {
      'label': 'Pengamanan Giat Pemda',
      'icon': Icons.groups_rounded,
      'color': AppColors.success,
    },
  };

  @override
  void dispose() {
    _locationController.dispose();
    _reportedPersonController.dispose();
    _reportedPhoneController.dispose();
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

    HapticFeedback.mediumImpact();
    final success = await ref.read(createReportProvider.notifier).submitReport(
          category: _selectedCategory,
          locationName: _locationController.text,
          reportedPerson: _reportedPersonController.text.isNotEmpty
              ? _reportedPersonController.text
              : null,
          reportedPersonContact: _reportedPhoneController.text.isNotEmpty
              ? _reportedPhoneController.text
              : null,
          description: _descController.text,
          actionTaken: _actionController.text,
        );

    if (success && mounted) {
      HapticFeedback.heavyImpact();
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
          content: const Text(
            'Laporan penindakan lapangan beserta foto ber-watermark GPS autentik telah berhasil diunggah ke Web Admin Command Center Satpol PP Indramayu.',
            style: TextStyle(fontSize: 13, color: AppColors.textSecondary, height: 1.4),
          ),
          actions: [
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

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Buat Laporan Penindakan Lapangan'),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // 1. In-App Camera Section with Watermark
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
                    height: 250,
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
                              // Watermark Stamp Overlay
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
                                      if (reportState.photoLocation != null)
                                        Text(
                                          'Koordinat GPS: ${reportState.photoLocation!.latitude.toStringAsFixed(6)}, ${reportState.photoLocation!.longitude.toStringAsFixed(6)} (±${reportState.photoLocation!.accuracy.toStringAsFixed(1)}m)',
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
                              // Retake badge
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

                // Tombol Bantuan Uji Coba Simulasi Foto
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

                const SizedBox(height: 22),

                // 2. Kategori Penindakan
                const Text(
                  'KATEGORI KEGIATAN PENINDAKAN',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w900,
                    letterSpacing: 0.8,
                    color: AppColors.textSecondary,
                  ),
                ),
                const SizedBox(height: 8),

                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: _categories.entries.map((entry) {
                    final isSelected = _selectedCategory == entry.key;
                    final categoryData = entry.value;
                    final icon = categoryData['icon'] as IconData;
                    final label = categoryData['label'] as String;

                    return ChoiceChip(
                      avatar: Icon(
                        icon,
                        size: 16,
                        color: isSelected ? AppColors.primaryDark : AppColors.textSecondary,
                      ),
                      label: Text(label),
                      selected: isSelected,
                      selectedColor: AppColors.primaryYellow,
                      backgroundColor: Colors.white,
                      labelStyle: TextStyle(
                        fontSize: 11,
                        fontWeight: isSelected ? FontWeight.w900 : FontWeight.w600,
                        color: isSelected ? AppColors.primaryDark : AppColors.textSecondary,
                      ),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14),
                        side: BorderSide(
                          color: isSelected ? AppColors.primaryYellow : AppColors.border,
                        ),
                      ),
                      onSelected: (val) {
                        if (val) setState(() => _selectedCategory = entry.key);
                      },
                    );
                  }).toList(),
                ),

                const SizedBox(height: 20),

                // 3. Lokasi Kejadian / Tilok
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

                // 4. Data Pelanggar Perda (Nama & No. HP)
                Row(
                  children: [
                    Expanded(
                      child: TextFormField(
                        controller: _reportedPersonController,
                        decoration: const InputDecoration(
                          labelText: 'Nama Terlapor / PKL',
                          hintText: 'Bpk. Slamet',
                          prefixIcon: Icon(Icons.person_outline),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: TextFormField(
                        controller: _reportedPhoneController,
                        keyboardType: TextInputType.phone,
                        decoration: const InputDecoration(
                          labelText: 'No. Kontak HP',
                          hintText: '081234567xxx',
                          prefixIcon: Icon(Icons.phone_outlined),
                        ),
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 14),

                // 5. Uraian Kejadian / Temuan Lapangan
                TextFormField(
                  controller: _descController,
                  maxLines: 3,
                  decoration: const InputDecoration(
                    labelText: 'Uraian Temuan / Kejadian Lapangan *',
                    hintText: 'Jelaskan kronologi pelanggaran perda atau ketertiban umum...',
                    alignLabelWithHint: true,
                  ),
                  validator: (v) => v == null || v.isEmpty ? 'Uraian kejadian wajib diisi' : null,
                ),

                const SizedBox(height: 14),

                // 6. Tindakan yang Diambil
                TextFormField(
                  controller: _actionController,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Tindakan yang Diambil Petugas *',
                    hintText: 'Contoh: Diberikan teguran lisan & surat peringatan humanis SP1...',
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

                // 7. Tombol Kirim Laporan ke Markas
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
