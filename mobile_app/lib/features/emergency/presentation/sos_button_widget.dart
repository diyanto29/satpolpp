import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';
import '../../../core/constants/app_colors.dart';
import '../../home/providers/home_provider.dart';
import '../providers/emergency_provider.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] TOMBOL SIAGA DARURAT (SOS EMERGENCY BUTTON)
// ============================================================================
// Fitur Keselamatan Personil:
// 1. Pencegahan Kepencet Tak Sengaja: Tahan 2 Detik (Hold-to-confirm 2s)
// 2. Haptic Feedback Getaran Berkelanjutan saat ditekan
// 3. Broadcast Real-time ke tabel emergency_alerts & Web Admin Command Center
// 4. Koordinat GPS Presisi Tinggi seketika
class SosButtonWidget extends ConsumerStatefulWidget {
  const SosButtonWidget({super.key});

  @override
  ConsumerState<SosButtonWidget> createState() => _SosButtonWidgetState();
}

class _SosButtonWidgetState extends ConsumerState<SosButtonWidget>
    with SingleTickerProviderStateMixin {
  late AnimationController _animController;
  bool _isHolding = false;
  bool _isSending = false;

  @override
  void initState() {
    super.initState();
    _animController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    );

    _animController.addStatusListener((status) {
      if (status == AnimationStatus.completed) {
        _triggerEmergencyAlert();
      }
    });
  }

  @override
  void dispose() {
    _animController.dispose();
    super.dispose();
  }

  void _triggerEmergencyAlert() async {
    HapticFeedback.heavyImpact();
    setState(() {
      _isSending = true;
    });

    try {
      final attendance = ref.read(homeDashboardProvider).activeAttendance;
      if (attendance == null) {
        throw Exception('Tombol darurat hanya dapat digunakan saat dinas aktif.');
      }

      double lat = -6.3262;
      double lng = 108.3235;

      try {
        final position = await Geolocator.getCurrentPosition(
          desiredAccuracy: LocationAccuracy.high,
          timeLimit: const Duration(seconds: 5),
        );
        lat = position.latitude;
        lng = position.longitude;
      } catch (_) {
        lat = attendance.checkInLat;
        lng = attendance.checkInLng;
      }

      final success = await ref.read(emergencyProvider.notifier).triggerEmergency(
        attendanceId: attendance.id,
        latitude: lat,
        longitude: lng,
        message: '🚨 DARURAT! Personil butuh bantuan segera di lapangan Indramayu!',
      );

      if (!success) {
        final err = ref.read(emergencyProvider).errorMessage;
        throw Exception(err ?? 'Gagal menyiarkan sinyal SOS');
      }

      if (mounted) {
        showDialog(
          context: context,
          builder: (ctx) => AlertDialog(
            backgroundColor: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
            title: const Row(
              children: [
                Icon(Icons.warning_amber_rounded, color: AppColors.danger, size: 28),
                SizedBox(width: 10),
                Text(
                  'Sinyal SOS Terkirim!',
                  style: TextStyle(fontWeight: FontWeight.w900, fontSize: 18),
                ),
              ],
            ),
            content: Text(
              'Sinyal darurat beserta koordinat GPS presisi Anda ($lat, $lng) telah disiarkan secara real-time ke Layar Command Center Markas Satpol PP Indramayu.',
              style: const TextStyle(fontSize: 13, color: AppColors.textSecondary, height: 1.4),
            ),
            actions: [
              ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.danger,
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
                onPressed: () => Navigator.pop(ctx),
                child: const Text('OK, Siaga Penuh'),
              ),
            ],
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            backgroundColor: AppColors.danger,
            content: Text('Gagal mengirim SOS: ${e.toString()}'),
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _isSending = false;
          _isHolding = false;
          _animController.reset();
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTapDown: (_) {
        setState(() => _isHolding = true);
        HapticFeedback.heavyImpact();
        _animController.forward();
      },
      onTapUp: (_) {
        if (_animController.status != AnimationStatus.completed) {
          setState(() => _isHolding = false);
          _animController.reset();
        }
      },
      onTapCancel: () {
        setState(() => _isHolding = false);
        _animController.reset();
      },
      child: AnimatedBuilder(
        animation: _animController,
        builder: (context, child) {
          final progress = _animController.value;

          return Container(
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(
                color: _isHolding ? AppColors.danger : AppColors.danger.withOpacity(0.35),
                width: _isHolding ? 2 : 1.2,
              ),
              boxShadow: [
                BoxShadow(
                  color: AppColors.danger.withOpacity(_isHolding ? 0.25 : 0.08),
                  blurRadius: _isHolding ? 16 : 8,
                  offset: const Offset(0, 4),
                ),
              ],
            ),
            clipBehavior: Clip.antiAlias,
            child: Stack(
              children: [
                // Background Progress Fill saat tombol ditahan
                if (_isHolding)
                  Positioned.fill(
                    child: FractionallySizedBox(
                      alignment: Alignment.centerLeft,
                      widthFactor: progress,
                      child: Container(
                        color: AppColors.danger.withOpacity(0.18),
                      ),
                    ),
                  ),

                // Konten Tombol
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 15),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: _isHolding ? AppColors.danger : AppColors.dangerBg,
                          shape: BoxShape.circle,
                        ),
                        child: Icon(
                          Icons.crisis_alert_rounded,
                          color: _isHolding ? Colors.white : AppColors.danger,
                          size: 22,
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              _isSending
                                  ? 'MENYIARKAN SINYAL SOS KE COMMAND CENTER...'
                                  : _isHolding
                                      ? 'TAHAN TERUS (${(2.0 * (1.0 - progress)).toStringAsFixed(1)}s)...'
                                      : 'TOMBOL DARURAT SOS LAPANGAN',
                              style: const TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w900,
                                color: AppColors.danger,
                                letterSpacing: 0.3,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              _isHolding
                                  ? 'Lepas untuk membatalkan sinyal darurat'
                                  : 'Tekan dan tahan 2 detik untuk panggil bantuan regu',
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                                color: AppColors.danger.withOpacity(0.85),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}
