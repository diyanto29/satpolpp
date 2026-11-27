import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../../home/providers/home_provider.dart';
import '../../tracking/services/location_tracking_service.dart';
import '../providers/checkin_provider.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] PRESENSI GEOFENCING POS PENJAGAAN SATPOL PP
// ============================================================================
// Fitur:
// 1. Validasi jarak spasial PostGIS radius <= 150m ke Posko (Pos Pendopo / Mako)
// 2. Deteksi Fake GPS / Mock Location
// 3. Mode Simulasi Uji Coba Sidang Skripsi
// 4. Pemicu otomatis Android Foreground Location Service setelah check-in sah
class CheckinScreen extends ConsumerStatefulWidget {
  const CheckinScreen({super.key});

  @override
  ConsumerState<CheckinScreen> createState() => _CheckinScreenState();
}

class _CheckinScreenState extends ConsumerState<CheckinScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final schedule = ref.read(homeDashboardProvider).todaySchedule;
      if (schedule != null) {
        ref.read(checkinProvider.notifier).evaluateCurrentLocation(schedule);
      }
    });
  }

  void _onCheckinPressed(ScheduleInfo schedule) async {
    HapticFeedback.mediumImpact();
    final success = await ref.read(checkinProvider.notifier).performCheckin(schedule);
    if (success && mounted) {
      HapticFeedback.heavyImpact();
      final activeAttend = ref.read(homeDashboardProvider).activeAttendance;
      if (activeAttend != null) {
        LocationTrackingService.instance.startTracking(attendanceId: activeAttend.id);
      }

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
                'Presensi Sah!',
                style: TextStyle(fontWeight: FontWeight.w900, fontSize: 18),
              ),
            ],
          ),
          content: Text(
            'Selamat bertugas! Anda telah terdaftar piket sah di ${schedule.postName}. Layanan pelacakan GPS dinas otomatis aktif di latar belakang.',
            style: const TextStyle(fontSize: 13, color: AppColors.textSecondary, height: 1.4),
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
                context.go('/home');
              },
              child: const Text('Ke Beranda Operasional'),
            ),
          ],
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final homeState = ref.watch(homeDashboardProvider);
    final checkinState = ref.watch(checkinProvider);
    final schedule = homeState.todaySchedule;

    if (schedule == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Presensi Geofencing')),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Icon(Icons.event_busy_rounded, size: 64, color: AppColors.textMuted),
                const SizedBox(height: 16),
                const Text(
                  'Tidak Ada Jadwal Piket Hari Ini',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 8),
                const Text(
                  'Regu Anda tidak terjadwal dinas pada tanggal ini. Status: Bebas Tugas / Cadangan.',
                  textAlign: TextAlign.center,
                  style: TextStyle(color: AppColors.textSecondary),
                ),
                const SizedBox(height: 24),
                ElevatedButton(
                  onPressed: () => context.pop(),
                  child: const Text('Kembali'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    final double? distance = checkinState.distanceMeters;
    final bool isInside = checkinState.isValidGeofence == true;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Presensi Geofencing Posko'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded),
            tooltip: 'Perbarui Sinyal GPS',
            onPressed: () {
              HapticFeedback.lightImpact();
              ref.read(checkinProvider.notifier).evaluateCurrentLocation(schedule);
            },
          ),
        ],
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // 1. Target Posko Card (Shipora Style)
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(24),
                  border: Border.all(color: AppColors.border),
                  boxShadow: AppColors.cardShadow,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AppColors.primaryYellow.withOpacity(0.2),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: const Icon(
                            Icons.location_on_rounded,
                            color: AppColors.primaryDark,
                            size: 24,
                          ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                schedule.postName,
                                style: const TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.w900,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                '${schedule.shiftName} (${schedule.startTime} - ${schedule.endTime} WIB)',
                                style: const TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    const Divider(height: 1, color: AppColors.borderLight),
                    const SizedBox(height: 14),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Batas Radius Validasi:',
                              style: TextStyle(fontSize: 11, color: AppColors.textSecondary),
                            ),
                            Text(
                              'Fungsi PostGIS ST_DWithin',
                              style: TextStyle(fontSize: 10, color: AppColors.textMuted),
                            ),
                          ],
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: AppColors.surfaceSubtle,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            '≤ ${schedule.allowedRadius} Meter',
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w800,
                              color: AppColors.textPrimary,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 24),

              // 2. Visual Radar / Geofencing Distance Meter
              Center(
                child: Container(
                  width: 230,
                  height: 230,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: isInside
                        ? AppColors.success.withOpacity(0.06)
                        : AppColors.danger.withOpacity(0.06),
                    border: Border.all(
                      color: isInside ? AppColors.success : AppColors.danger.withOpacity(0.5),
                      width: 2.5,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: (isInside ? AppColors.success : AppColors.danger).withOpacity(0.12),
                        blurRadius: 24,
                        offset: const Offset(0, 8),
                      ),
                    ],
                  ),
                  child: Center(
                    child: checkinState.isLoading
                        ? const Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              CircularProgressIndicator(
                                strokeWidth: 3,
                                valueColor: AlwaysStoppedAnimation<Color>(AppColors.primaryDark),
                              ),
                              SizedBox(height: 12),
                              Text(
                                'Membaca Sinyal GPS...',
                                style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
                              ),
                            ],
                          )
                        : Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(
                                isInside ? Icons.check_circle_rounded : Icons.radar_rounded,
                                size: 50,
                                color: isInside ? AppColors.success : AppColors.danger,
                              ),
                              const SizedBox(height: 8),
                              Text(
                                distance != null ? '${distance.toStringAsFixed(1)} m' : '-- m',
                                style: TextStyle(
                                  fontSize: 30,
                                  fontWeight: FontWeight.w900,
                                  letterSpacing: -0.5,
                                  color: isInside ? AppColors.success : AppColors.danger,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                                decoration: BoxDecoration(
                                  color: isInside ? AppColors.successBg : AppColors.dangerBg,
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Text(
                                  isInside ? 'DI DALAM RADIUS POSKO' : 'DI LUAR RADIUS POSKO',
                                  style: TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.w900,
                                    color: isInside ? AppColors.success : AppColors.danger,
                                  ),
                                ),
                              ),
                            ],
                          ),
                  ),
                ),
              ),

              const SizedBox(height: 24),

              // 3. Status Keamanan Anti-Fake GPS
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.border),
                ),
                child: Row(
                  children: [
                    Icon(
                      checkinState.isMockDetected ? Icons.warning_amber_rounded : Icons.verified_user_rounded,
                      size: 20,
                      color: checkinState.isMockDetected ? AppColors.danger : AppColors.success,
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        checkinState.isMockDetected
                            ? 'Peringatan: Fake GPS / Mock Location Terdeteksi!'
                            : 'Validasi Hardware: GPS Fisik Otentik (Anti-Mock)',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: checkinState.isMockDetected ? AppColors.danger : AppColors.textPrimary,
                        ),
                      ),
                    ),
                  ],
                ),
              ),

              // Notifikasi Pesan Sukses / Info Mode Simulasi
              if (checkinState.successMessage != null) ...[
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.successBg,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.success.withOpacity(0.3)),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.check_circle_outline, color: AppColors.success, size: 18),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          checkinState.successMessage!,
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: AppColors.success,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],

              // Notifikasi Error
              if (checkinState.errorMessage != null) ...[
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.dangerBg,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.danger.withOpacity(0.3)),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.error_outline, color: AppColors.danger, size: 18),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          checkinState.errorMessage!,
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: AppColors.danger,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],

              const SizedBox(height: 20),

              // 4. Tombol Utama: Check-in Sekarang
              ElevatedButton(
                onPressed: (isInside && !checkinState.isLoading)
                    ? () => _onCheckinPressed(schedule)
                    : null,
                style: ElevatedButton.styleFrom(
                  backgroundColor: isInside ? AppColors.primaryYellow : Colors.grey.shade300,
                  foregroundColor: isInside ? AppColors.primaryDark : Colors.grey.shade600,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                ),
                child: checkinState.isLoading
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : Text(
                        isInside
                            ? 'Konfirmasi Presensi Sah (Mulai Dinas)'
                            : 'Dekati Posko (Maks. ${schedule.allowedRadius}m)',
                      ),
              ),

              const SizedBox(height: 16),

              // 5. Fitur Bantuan Sidang: Simulasi Koordinat Posko
              OutlinedButton.icon(
                onPressed: () {
                  HapticFeedback.lightImpact();
                  ref.read(checkinProvider.notifier).simulatePoskoLocation(schedule);
                },
                icon: const Icon(Icons.science_outlined, size: 18, color: Color(0xFFD97706)),
                label: const Text(
                  '🧪 Simulasikan Koordinat di Posko (Uji Coba Sidang)',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFFB45309)),
                ),
                style: OutlinedButton.styleFrom(
                  backgroundColor: const Color(0xFFFFFBEB),
                  side: const BorderSide(color: Color(0xFFFDE68A)),
                  minimumSize: const Size.fromHeight(46),
                ),
              ),

              const SizedBox(height: 12),
              const Text(
                'Sistem Geofencing otomatis memvalidasi koordinat GPS personil menggunakan fungsi spasial PostGIS ST_DWithin di Supabase PostgreSQL.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 10, color: AppColors.textMuted, height: 1.4),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
