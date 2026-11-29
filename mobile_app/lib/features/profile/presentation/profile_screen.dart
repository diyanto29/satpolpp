import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../auth/providers/auth_provider.dart';
import '../../navigation/presentation/main_scaffold_screen.dart';
import '../../tracking/services/location_tracking_service.dart';
import '../providers/profile_provider.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] PROFIL PERSONIL & RINGKASAN KINERJA PATROLI
// ============================================================================
// Fokus Utama:
// 1. Kartu Identitas Personil (NIP, Jabatan, Regu, Kontak, Status GPS)
// 2. Metrik Kinerja Patroli Bulan Ini (Jam Patroli, Laporan Giat, Tilok, Sesi)
// 3. Pintasan Langsung ke Tab Linimasa Patroli Saya
// 4. Status Keamanan GPS & Tombol Keluar Akun Dinas (Logout)
class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  static void _safeHaptic([String type = 'light']) {
    try {
      if (type == 'medium') {
        HapticFeedback.mediumImpact();
      } else if (type == 'selection') {
        HapticFeedback.selectionClick();
      } else {
        HapticFeedback.lightImpact();
      }
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final profileState = ref.watch(profileProvider);
    final authState = ref.watch(authProvider);
    final user = authState.user;
    final isTrackingRunning = LocationTrackingService.instance.isRunning;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        scrolledUnderElevation: 1,
        titleSpacing: 20,
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Profil & Rekam Kinerja',
              style: TextStyle(
                color: AppColors.textPrimary,
                fontSize: 18,
                fontWeight: FontWeight.w900,
                letterSpacing: -0.3,
              ),
            ),
            Text(
              'Markas Komando Satpol PP Indramayu',
              style: TextStyle(
                color: AppColors.textSecondary,
                fontSize: 12,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            onPressed: () {
              _safeHaptic('light');
              ref.read(profileProvider.notifier).loadProfileAndTraceData();
            },
            icon: const Icon(
              Icons.refresh_rounded,
              color: AppColors.textSecondary,
            ),
            tooltip: 'Segarkan Data',
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: SafeArea(
        child: profileState.isLoading
            ? const Center(
                child: CircularProgressIndicator(
                  color: AppColors.primaryYellow,
                ),
              )
            : RefreshIndicator(
                color: AppColors.primaryYellow,
                onRefresh: () async {
                  await ref
                      .read(profileProvider.notifier)
                      .loadProfileAndTraceData();
                },
                child: ListView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  padding: const EdgeInsets.fromLTRB(20, 16, 20, 100),
                  children: [
                    // 1. Kartu Identitas Personil
                    _buildPersonnelProfileCard(
                      context,
                      user,
                      isTrackingRunning,
                    ),
                    const SizedBox(height: 20),

                    // 2. Metrik Kinerja Patroli (4 Cards Grid)
                    _buildPerformanceMetricsGrid(profileState),
                    const SizedBox(height: 20),

                    // 3. Pintasan ke Tab Linimasa Patroli Saya
                    GestureDetector(
                      onTap: () {
                        _safeHaptic('light');
                        ref.read(bottomNavIndexProvider.notifier).state = 2;
                      },
                      child: Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(22),
                          boxShadow: AppColors.cardShadow,
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 42,
                              height: 42,
                              decoration: BoxDecoration(
                                color: AppColors.primaryYellow.withValues(
                                  alpha: 0.2,
                                ),
                                borderRadius: BorderRadius.circular(14),
                              ),
                              child: const Icon(
                                Icons.timeline_rounded,
                                color: AppColors.primaryDark,
                                size: 22,
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                mainAxisSize: MainAxisSize.min,
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'Linimasa Patroli Saya',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w800,
                                      color: AppColors.textPrimary,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    '${profileState.workTraceLogs.length} riwayat patroli & laporan giat terekam',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      fontSize: 11,
                                      color: AppColors.textSecondary,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 8),
                            const Icon(
                              Icons.arrow_forward_ios_rounded,
                              size: 14,
                              color: AppColors.textMuted,
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 20),

                    // 4. Pengaturan Sistem & Logout
                    _buildSettingsAndLogoutCard(
                      context,
                      ref,
                      isTrackingRunning,
                    ),
                  ],
                ),
              ),
      ),
    );
  }

  Widget _buildPersonnelProfileCard(
    BuildContext context,
    UserModel? user,
    bool isTrackingRunning,
  ) {
    final initials = (user?.name ?? 'AP')
        .split(' ')
        .map((e) => e.isNotEmpty ? e[0] : '')
        .take(2)
        .join();

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        boxShadow: AppColors.cardShadow,
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            children: [
              Stack(
                alignment: Alignment.bottomRight,
                children: [
                  Container(
                    width: 64,
                    height: 64,
                    decoration: BoxDecoration(
                      color: AppColors.primaryDark,
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: AppColors.primaryYellow,
                        width: 2.5,
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: AppColors.primaryYellow.withValues(alpha: 0.3),
                          blurRadius: 10,
                          offset: const Offset(0, 3),
                        ),
                      ],
                    ),
                    alignment: Alignment.center,
                    child: Text(
                      initials,
                      style: const TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.w900,
                        color: AppColors.primaryYellow,
                        letterSpacing: 1,
                      ),
                    ),
                  ),
                  Container(
                    width: 18,
                    height: 18,
                    decoration: BoxDecoration(
                      color: isTrackingRunning
                          ? AppColors.success
                          : Colors.blueGrey.shade400,
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.white, width: 2),
                    ),
                  ),
                ],
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      user?.name ?? 'Bripka Hendra Gunawan',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w900,
                        color: AppColors.textPrimary,
                        letterSpacing: -0.3,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      user?.positionTitle ?? 'Komandan Regu (Danru) Patroli',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: Colors.amber.shade900,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      'NIP: ${user?.nip ?? "19900101 201501 1 001"}',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: 11,
                        fontFamily: 'monospace',
                        color: AppColors.textMuted,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const Divider(height: 24, color: AppColors.borderLight),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              _buildProfileChip(
                Icons.shield_rounded,
                user?.teamName ?? 'Regu 1 Patroli',
                AppColors.primaryYellow.withValues(alpha: 0.2),
                AppColors.textPrimary,
              ),
              _buildProfileChip(
                Icons.phone_rounded,
                user?.phone ?? '0812-2233-4455',
                AppColors.surfaceSubtle,
                AppColors.textSecondary,
              ),
              _buildProfileChip(
                Icons.radar_rounded,
                isTrackingRunning ? 'GPS PATROLI ON' : 'OFFLINE',
                isTrackingRunning
                    ? AppColors.successBg
                    : AppColors.surfaceSubtle,
                isTrackingRunning ? AppColors.success : AppColors.textMuted,
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildProfileChip(
    IconData icon,
    String text,
    Color bg,
    Color textCol,
  ) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 12, color: textCol),
          const SizedBox(width: 4),
          Text(
            text,
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w800,
              color: textCol,
            ),
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }

  Widget _buildPerformanceMetricsGrid(ProfileState state) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'REKAP PATROLI BULAN INI',
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w800,
            color: AppColors.textMuted,
            letterSpacing: 0.5,
          ),
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            Expanded(
              child: _buildMetricCard(
                'JAM PATROLI',
                '${state.totalDutyHours} Jam',
                'Akumulasi tugas',
                Icons.access_time_filled_rounded,
                Colors.amber.shade700,
                Colors.amber.shade50,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildMetricCard(
                'LAPORAN',
                '${state.totalReportsCount} Giat',
                'Bukti terverifikasi',
                Icons.fact_check_rounded,
                AppColors.info,
                AppColors.infoBg,
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: _buildMetricCard(
                'PATROLI TILOK',
                '${state.totalCheckpointsCount} Titik',
                'Singgah pantauan',
                Icons.explore_rounded,
                AppColors.purple,
                AppColors.purpleBg,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildMetricCard(
                'SESI PATROLI',
                '${state.completedPresensiCount} Sesi',
                'Patroli terlaksana',
                Icons.directions_run_rounded,
                AppColors.success,
                AppColors.successBg,
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildMetricCard(
    String label,
    String value,
    String sub,
    IconData icon,
    Color color,
    Color bg,
  ) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: AppColors.cardShadow,
        border: Border.all(color: AppColors.borderLight),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w800,
                    color: AppColors.textMuted,
                    letterSpacing: 0.3,
                  ),
                ),
              ),
              const SizedBox(width: 4),
              Container(
                width: 30,
                height: 30,
                decoration: BoxDecoration(
                  color: bg,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(icon, color: color, size: 16),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            value,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w900,
              color: AppColors.textPrimary,
              letterSpacing: -0.3,
            ),
          ),
          Text(
            sub,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontSize: 10,
              color: AppColors.textSecondary,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSettingsAndLogoutCard(
    BuildContext context,
    WidgetRef ref,
    bool isTrackingRunning,
  ) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        boxShadow: AppColors.cardShadow,
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'SISTEM & KEAMANAN AKUN',
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w800,
              color: AppColors.textMuted,
              letterSpacing: 0.5,
            ),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              const Icon(
                Icons.satellite_alt_rounded,
                size: 18,
                color: AppColors.info,
              ),
              const SizedBox(width: 10),
              const Expanded(
                child: Text(
                  'Layanan Background GPS',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: isTrackingRunning
                      ? AppColors.successBg
                      : AppColors.surfaceSubtle,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  isTrackingRunning ? 'PATROLI AKTIF' : 'NONAKTIF',
                  style: TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w900,
                    color: isTrackingRunning
                        ? AppColors.success
                        : AppColors.textMuted,
                  ),
                ),
              ),
            ],
          ),
          const Divider(height: 20, color: AppColors.borderLight),
          const Row(
            children: [
              Icon(Icons.shield_rounded, size: 18, color: AppColors.success),
              SizedBox(width: 10),
              Expanded(
                child: Text(
                  'Proteksi Anti-Mock GPS',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
              ),
              SizedBox(width: 8),
              Text(
                'Terlindungi',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w800,
                  color: AppColors.success,
                ),
              ),
            ],
          ),
          const Divider(height: 20, color: AppColors.borderLight),
          const Row(
            children: [
              Icon(
                Icons.info_outline_rounded,
                size: 18,
                color: AppColors.textMuted,
              ),
              SizedBox(width: 10),
              Expanded(
                child: Text(
                  'Versi Aplikasi',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
              ),
              SizedBox(width: 8),
              Text(
                'v1.0.0 (Skripsi Release)',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textMuted,
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          SizedBox(
            width: double.infinity,
            height: 52,
            child: OutlinedButton.icon(
              style: OutlinedButton.styleFrom(
                side: const BorderSide(color: AppColors.danger, width: 1.5),
                foregroundColor: AppColors.danger,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
              ),
              onPressed: () => _showLogoutConfirmDialog(context, ref),
              icon: const Icon(Icons.logout_rounded, size: 20),
              label: const Text(
                'Keluar Akun Dinas (Logout)',
                style: TextStyle(fontSize: 13, fontWeight: FontWeight.w900),
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _showLogoutConfirmDialog(BuildContext context, WidgetRef ref) {
    _safeHaptic('medium');
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Row(
          children: [
            Icon(
              Icons.power_settings_new_rounded,
              color: AppColors.danger,
              size: 24,
            ),
            SizedBox(width: 10),
            Text(
              'Keluar Akun Dinas?',
              style: TextStyle(fontWeight: FontWeight.w900, fontSize: 17),
            ),
          ],
        ),
        content: const Text(
          'Apakah Anda yakin ingin keluar? Layanan pelacakan patroli akan dihentikan dan sesi akun Anda akan dibersihkan.',
          style: TextStyle(
            fontSize: 13,
            color: AppColors.textSecondary,
            height: 1.4,
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Batal'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.danger,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(14),
              ),
            ),
            onPressed: () async {
              Navigator.pop(ctx);
              LocationTrackingService.instance.stopTracking();
              await ref.read(authProvider.notifier).logout();
            },
            child: const Text('Ya, Keluar'),
          ),
        ],
      ),
    );
  }
}
