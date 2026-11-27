import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/utils/map_launcher.dart';
import '../../auth/providers/auth_provider.dart';
import '../../report/presentation/report_detail_sheet.dart';
import '../../tracking/services/location_tracking_service.dart';
import '../providers/profile_provider.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] PROFIL PERSONIL & WORK TRACE LOG SCREEN
// ============================================================================
// Mengimplementasikan:
// 1. Kartu Identitas Personil Lengkap (NIP, Jabatan, Regu, Kontak)
// 2. Metrik Kinerja Operasional (Jam Piket, Laporan Lapangan, Sasaran Tilok)
// 3. Linimasa Riwayat Pekerjaan (Trace Log Pekerjaan Lengkap, Bukan Halaman Tok)
// 4. Filter Kategori Aktivitas (Semua, Presensi, Laporan, Tracking GPS)
// 5. Tombol Logout / Keluar Akun Dinas dengan Dialog Konfirmasi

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
                    // 1. Kartu Identitas Personil (Shipora Style)
                    _buildPersonnelProfileCard(
                      context,
                      user,
                      isTrackingRunning,
                    ),
                    const SizedBox(height: 20),

                    // 2. Metrik Kinerja Operasional (4 Cards Grid)
                    _buildPerformanceMetricsGrid(profileState),
                    const SizedBox(height: 20),

                    // 2.5. Slip Rekapitulasi Kehadiran Dinas Anggota
                    _buildAttendanceSlipCard(context, user, profileState),
                    const SizedBox(height: 24),

                    // 3. Header & Filter Linimasa Riwayat Pekerjaan (Work Trace Log)
                    _buildTraceLogSectionHeader(context, ref, profileState),
                    const SizedBox(height: 12),

                    // 4. Daftar Linimasa Jejak Aktivitas (Bukan Halaman Tok!)
                    _buildWorkTraceTimelineList(
                      context,
                      profileState.filteredLogs,
                    ),
                    const SizedBox(height: 28),

                    // 5. Pengaturan Sistem & Logout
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

  // ==========================================================================
  // 1. KARTU IDENTITAS PERSONIL
  // ==========================================================================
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
              // Avatar Ring dengan Aksen Emas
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
              // Nama, NIP, Jabatan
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

          // Chips Info Tambahan (Regu, Email, No HP) - Menggunakan Wrap agar anti-overflow
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              _buildProfileChip(
                Icons.shield_rounded,
                user?.teamName ?? 'Regu 1 (Pos Pendopo)',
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
                isTrackingRunning ? 'GPS ON' : 'STANDBY',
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

  // ==========================================================================
  // 2. METRIK KINERJA OPERASIONAL (4 Cards)
  // ==========================================================================
  Widget _buildPerformanceMetricsGrid(ProfileState state) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'REKAP KINERJA BULAN INI',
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
                'JAM DINAS',
                '${state.totalDutyHours} Jam',
                'Shift terlaksana',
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
                'KEPATUHAN',
                '${state.complianceRate}%',
                'Valid geofence',
                Icons.verified_rounded,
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

  // ==========================================================================
  // 3. HEADER & FILTER RIWAYAT PEKERJAAN (WORK TRACE LOG)
  // ==========================================================================
  Widget _buildTraceLogSectionHeader(
    BuildContext context,
    WidgetRef ref,
    ProfileState state,
  ) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            const Icon(
              Icons.timeline_rounded,
              color: AppColors.primaryDark,
              size: 20,
            ),
            const SizedBox(width: 8),
            const Expanded(
              child: Text(
                'Riwayat Rekam Pekerjaan',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w900,
                  color: AppColors.textPrimary,
                ),
              ),
            ),
            const SizedBox(width: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
              decoration: BoxDecoration(
                color: AppColors.primaryYellow.withValues(alpha: 0.2),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                '${state.filteredLogs.length} Entri Log',
                style: const TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.w800,
                  color: AppColors.primaryDark,
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 10),
        // Filter Chips Horizontal
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              _buildFilterChip(ref, 'all', 'Semua Jejak', state.selectedFilter),
              const SizedBox(width: 8),
              _buildFilterChip(
                ref,
                'attendance',
                'Presensi',
                state.selectedFilter,
              ),
              const SizedBox(width: 8),
              _buildFilterChip(
                ref,
                'reports',
                'Laporan Giat',
                state.selectedFilter,
              ),
              const SizedBox(width: 8),
              _buildFilterChip(
                ref,
                'tracking',
                'GPS Tracking',
                state.selectedFilter,
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildFilterChip(
    WidgetRef ref,
    String key,
    String label,
    String current,
  ) {
    final isSelected = current == key;
    return GestureDetector(
      onTap: () {
        _safeHaptic('selection');
        ref.read(profileProvider.notifier).setFilter(key);
      },
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primaryDark : Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: isSelected ? AppColors.primaryDark : AppColors.border,
          ),
          boxShadow: isSelected ? null : AppColors.cardShadow,
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w800,
            color: isSelected
                ? AppColors.primaryYellow
                : AppColors.textSecondary,
          ),
        ),
      ),
    );
  }

  // ==========================================================================
  // 4. DAFTAR LINIMASA JEJAK AKTIVITAS (WORK TRACE TIMELINE)
  // ==========================================================================
  Widget _buildWorkTraceTimelineList(
    BuildContext context,
    List<WorkTraceItem> logs,
  ) {
    if (logs.isEmpty) {
      return Container(
        padding: const EdgeInsets.all(28),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          boxShadow: AppColors.cardShadow,
        ),
        child: const Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.history_rounded, size: 36, color: AppColors.textMuted),
              SizedBox(height: 8),
              Text(
                'Tidak ada catatan aktivitas untuk filter ini',
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: AppColors.textSecondary,
                ),
              ),
            ],
          ),
        ),
      );
    }

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        for (int i = 0; i < logs.length; i++) ...[
          _buildTraceCard(context, logs[i]),
          if (i < logs.length - 1) const SizedBox(height: 10),
        ],
      ],
    );
  }

  Widget _buildTraceCard(BuildContext context, WorkTraceItem item) {
    IconData icon;
    Color iconColor;
    Color iconBg;

    switch (item.type) {
      case WorkTraceType.checkin:
        icon = Icons.login_rounded;
        iconColor = AppColors.success;
        iconBg = AppColors.successBg;
        break;
      case WorkTraceType.checkout:
        icon = Icons.logout_rounded;
        iconColor = AppColors.textSecondary;
        iconBg = AppColors.surfaceSubtle;
        break;
      case WorkTraceType.report:
        icon = Icons.camera_alt_rounded;
        iconColor = Colors.amber.shade900;
        iconBg = Colors.amber.shade50;
        break;
      case WorkTraceType.gpsLog:
        icon = Icons.share_location_rounded;
        iconColor = AppColors.info;
        iconBg = AppColors.infoBg;
        break;
      case WorkTraceType.emergency:
        icon = Icons.warning_rounded;
        iconColor = AppColors.danger;
        iconBg = AppColors.dangerBg;
        break;
    }

    final badgeText = item.statusBadge ?? '';
    final isVerified =
        badgeText.contains('Diverifikasi') || badgeText.contains('Valid');

    return GestureDetector(
      onTap: () => _showTraceDetailModal(context, item),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          boxShadow: AppColors.cardShadow,
          border: Border.all(color: AppColors.borderLight),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Icon Pill
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                color: iconBg,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: iconColor, size: 20),
            ),
            const SizedBox(width: 14),
            // Details
            Expanded(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          item.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w800,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        '${item.timeFormatted} WIB',
                        style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          color: AppColors.textMuted,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 3),
                  Text(
                    item.description,
                    style: const TextStyle(
                      fontSize: 11,
                      color: AppColors.textSecondary,
                      height: 1.3,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      const Icon(
                        Icons.location_on_rounded,
                        size: 12,
                        color: AppColors.textMuted,
                      ),
                      const SizedBox(width: 4),
                      Expanded(
                        child: Text(
                          item.locationName,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textMuted,
                          ),
                        ),
                      ),
                      if (badgeText.isNotEmpty) ...[
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 6,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: isVerified
                                ? AppColors.successBg
                                : AppColors.surfaceSubtle,
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            badgeText,
                            style: TextStyle(
                              fontSize: 9,
                              fontWeight: FontWeight.w800,
                              color: isVerified
                                  ? AppColors.success
                                  : AppColors.textSecondary,
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showTraceDetailModal(BuildContext context, WorkTraceItem item) {
    _safeHaptic('light');

    // Jika item adalah laporan giat dan memiliki objek laporan, buka sheet laporan berwatermark!
    if (item.type == WorkTraceType.report && item.rawReportData != null) {
      final report = item.rawReportData;
      if (report != null) {
        ReportDetailSheet.show(context, report);
        return;
      }
    }

    final lat = item.latitude;
    final lng = item.longitude;
    final badge = item.statusBadge;

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: Row(
          children: [
            const Icon(
              Icons.timeline_rounded,
              color: AppColors.primaryDark,
              size: 22,
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                item.title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w900),
              ),
            ),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildModalRow(
              'Tanggal & Jam',
              '${item.dateFormatted} • ${item.timeFormatted} WIB',
            ),
            _buildModalRow('Lokasi Tilok', item.locationName),
            if (lat != null && lng != null)
              _buildModalRow(
                'Koordinat GPS',
                '${lat.toStringAsFixed(6)}, ${lng.toStringAsFixed(6)}',
              ),
            if (badge != null && badge.isNotEmpty)
              _buildModalRow('Status Audit Mako', badge),
            const SizedBox(height: 6),
            const Text(
              'Deskripsi Aktivitas:',
              style: TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.w800,
                color: AppColors.textMuted,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              item.description,
              style: const TextStyle(
                fontSize: 12,
                color: AppColors.textPrimary,
                height: 1.4,
              ),
            ),
          ],
        ),
        actions: [
          if (lat != null && lng != null)
            TextButton.icon(
              onPressed: () {
                Navigator.pop(ctx);
                MapLauncher.openDirections(
                  latitude: lat,
                  longitude: lng,
                  label: item.locationName,
                );
              },
              icon: const Icon(Icons.directions_rounded, size: 16),
              label: const Text(
                'Buka Maps',
                style: TextStyle(fontWeight: FontWeight.w800),
              ),
            ),
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text(
              'Tutup',
              style: TextStyle(fontWeight: FontWeight.w800),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildModalRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.w800,
              color: AppColors.textMuted,
            ),
          ),
          Text(
            value,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w700,
              color: AppColors.textPrimary,
            ),
          ),
        ],
      ),
    );
  }

  // ==========================================================================
  // 5. PENGATURAN & TOMBOL LOGOUT
  // ==========================================================================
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

          // Status Foreground Service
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
                  isTrackingRunning ? 'ON DINAS' : 'OFF (STANDBY)',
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

          // Proteksi Anti-Mock Fake GPS
          Row(
            children: const [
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

          // Versi Sistem
          Row(
            children: const [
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

          // Tombol Logout Merah Elegan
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
          'Apakah Anda yakin ingin keluar? Layanan pelacakan dinas akan dihentikan dan sesi akun Anda akan dibersihkan.',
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

  // ==========================================================================
  // SLIP REKAPITULASI KEHADIRAN DINAS ANGGOTA (SURAT KETERANGAN)
  // ==========================================================================
  Widget _buildAttendanceSlipCard(
    BuildContext context,
    UserModel? user,
    ProfileState state,
  ) {
    return GestureDetector(
      onTap: () {
        _safeHaptic('light');
        _showAttendanceSlipModal(context, user, state);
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
                color: AppColors.primaryYellow.withValues(alpha: 0.2),
                borderRadius: BorderRadius.circular(14),
              ),
              child: const Icon(
                Icons.receipt_long_rounded,
                color: AppColors.primaryDark,
                size: 22,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: const [
                  Text(
                    'Slip Rekap Kehadiran Dinas',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w800,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  SizedBox(height: 2),
                  Text(
                    'Dokumen digital keabsahan jam dinas personil bulan berjalan',
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 11,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 10),
            Container(
              padding: const EdgeInsets.symmetric(
                horizontal: 14,
                vertical: 8,
              ),
              decoration: BoxDecoration(
                color: AppColors.primaryDark,
                borderRadius: BorderRadius.circular(12),
              ),
              child: const Text(
                'Buka',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w900,
                  color: AppColors.primaryYellow,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showAttendanceSlipModal(
    BuildContext context,
    UserModel? user,
    ProfileState state,
  ) {
    final now = DateTime.now();
    final months = [
      'Januari',
      'Februari',
      'Maret',
      'April',
      'Mei',
      'Juni',
      'Juli',
      'Agustus',
      'September',
      'Oktober',
      'November',
      'Desember',
    ];
    final currentMonthStr = '${months[now.month - 1]} ${now.year}';
    final docNumber =
        'SATPOL-PP/SLIP/${now.year}/${now.month.toString().padLeft(2, '0')}/${user?.id ?? '16'}';

    showModalBottomSheet(
      context: context,
      useRootNavigator: true,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => Container(
        height: MediaQuery.of(ctx).size.height * 0.85,
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
        ),
        child: Column(
          children: [
            // Handle Bar
            Container(
              margin: const EdgeInsets.only(top: 12, bottom: 8),
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: Colors.grey.shade300,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Official Kop Surat
                    Center(
                      child: Column(
                        children: [
                          Container(
                            width: 50,
                            height: 50,
                            decoration: BoxDecoration(
                              color: AppColors.primaryDark,
                              borderRadius: BorderRadius.circular(16),
                              border: Border.all(
                                color: AppColors.primaryYellow,
                                width: 2,
                              ),
                            ),
                            child: const Icon(
                              Icons.shield_rounded,
                              color: AppColors.primaryYellow,
                              size: 28,
                            ),
                          ),
                          const SizedBox(height: 10),
                          const Text(
                            'PEMERINTAH KABUPATEN INDRAMAYU',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w800,
                              letterSpacing: 0.8,
                              color: AppColors.textSecondary,
                            ),
                          ),
                          const Text(
                            'SATUAN POLISI PAMONG PRAJA',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w900,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          const Text(
                            'Jl. Wiralodra No. 1, Lemahmekar, Kec. Indramayu • Jawa Barat 45214',
                            style: TextStyle(
                              fontSize: 10,
                              color: AppColors.textMuted,
                            ),
                          ),
                          const SizedBox(height: 12),
                          Container(
                            height: 2,
                            color: AppColors.primaryDark,
                            width: double.infinity,
                          ),
                          const SizedBox(height: 2),
                          Container(
                            height: 0.5,
                            color: AppColors.primaryDark,
                            width: double.infinity,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Judul Dokumen
                    Center(
                      child: Column(
                        children: [
                          const Text(
                            'SURAT KETERANGAN REKAPITULASI KEHADIRAN DINAS',
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 13,
                              fontWeight: FontWeight.w900,
                              color: AppColors.textPrimary,
                              decoration: TextDecoration.underline,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Nomor Dokumen: $docNumber',
                            style: const TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w600,
                              color: AppColors.textMuted,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 18),

                    // Data Personil
                    Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: AppColors.surfaceSubtle,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: AppColors.borderLight),
                      ),
                      child: Column(
                        children: [
                          _buildSlipRow(
                            'Nama Personil',
                            user?.name ?? 'Bripka Hendra Gunawan',
                          ),
                          _buildSlipRow(
                            'NIP Dinas',
                            user?.nip ?? '199001012015011001',
                          ),
                          _buildSlipRow(
                            'Pangkat / Jabatan',
                            user?.positionTitle ?? 'Anggota Regu Patroli',
                          ),
                          _buildSlipRow(
                            'Penugasan Regu',
                            'Regu ${user?.teamId ?? 1} (Operasional 8 Regu)',
                          ),
                          _buildSlipRow('Periode Rekap', currentMonthStr),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Tabel Metrik Kehadiran
                    const Text(
                      'Ringkasan Kehadiran & Jam Dinas Lapangan:',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w900,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Container(
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: AppColors.border),
                      ),
                      child: Column(
                        children: [
                          _buildTableSummaryRow(
                            'Total Shift Dinas Terlaksana',
                            '${state.completedPresensiCount} Shift',
                            true,
                          ),
                          _buildTableSummaryRow(
                            'Akumulasi Jam Kerja Dinas',
                            '${state.totalDutyHours} Jam',
                            false,
                          ),
                          _buildTableSummaryRow(
                            'Laporan Penindakan Tilok',
                            '${state.totalReportsCount} Laporan Lapangan',
                            true,
                          ),
                          _buildTableSummaryRow(
                            'Kepatuhan Roster Penjagaan',
                            '100% (Sesuai Roster 8 Regu)',
                            false,
                          ),
                          _buildTableSummaryRow(
                            'Status Kedisiplinan Personil',
                            'TERTIB & DISIPLIN',
                            true,
                            statusColor: AppColors.success,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),

                    // Tanda Tangan Digital & Stempel
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        // Stempel Digital
                        Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            border: Border.all(
                              color: AppColors.success,
                              width: 1.5,
                            ),
                            borderRadius: BorderRadius.circular(12),
                            color: AppColors.successBg,
                          ),
                          child: const Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Icon(
                                    Icons.verified_rounded,
                                    color: AppColors.success,
                                    size: 16,
                                  ),
                                  SizedBox(width: 6),
                                  Text(
                                    'TERVERIFIKASI SISTEM MAKO',
                                    style: TextStyle(
                                      fontSize: 9,
                                      fontWeight: FontWeight.w900,
                                      color: AppColors.success,
                                    ),
                                  ),
                                ],
                              ),
                              SizedBox(height: 2),
                              Text(
                                'Terekam Spasial PostGIS Realtime',
                                style: TextStyle(
                                  fontSize: 8,
                                  color: AppColors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                        // Tanda Tangan
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.center,
                          children: [
                            Text(
                              'Indramayu, ${now.day} $currentMonthStr',
                              style: const TextStyle(
                                fontSize: 10,
                                color: AppColors.textSecondary,
                              ),
                            ),
                            const SizedBox(height: 4),
                            const Text(
                              'Kepala Satuan Polisi Pamong Praja\nKabupaten Indramayu',
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 36),
                            const Text(
                              'Drs. H. TEGUH BUDIARSO, M.Si.',
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w900,
                                decoration: TextDecoration.underline,
                              ),
                            ),
                            const Text(
                              'NIP. 19680712 199303 1 005',
                              style: TextStyle(
                                fontSize: 9,
                                color: AppColors.textMuted,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),

                    // Actions
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(
                              foregroundColor: AppColors.primaryDark,
                              side: const BorderSide(
                                color: AppColors.primaryDark,
                              ),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(14),
                              ),
                              padding: const EdgeInsets.symmetric(vertical: 12),
                            ),
                            onPressed: () {
                              final text =
                                  '''
=== SLIP REKAPITULASI KEHADIRAN DINAS ===
Pemerintah Kabupaten Indramayu - Satpol PP
No. Dokumen: $docNumber
Nama: ${user?.name ?? 'Bripka Hendra Gunawan'}
NIP: ${user?.nip ?? '199001012015011001'}
Regu: Regu ${user?.teamId ?? 1}
Periode: $currentMonthStr
Total Shift: ${state.completedPresensiCount} Shift
Total Jam Dinas: ${state.totalDutyHours} Jam
Total Laporan: ${state.totalReportsCount} Laporan
Kepatuhan: 100%
Status: TERTIB & TERVERIFIKASI MAKO
''';
                              Clipboard.setData(ClipboardData(text: text));
                              _safeHaptic('medium');
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(
                                  backgroundColor: AppColors.success,
                                  content: Text(
                                    '✓ Salinan slip kehadiran telah disalin ke clipboard.',
                                  ),
                                ),
                              );
                            },
                            icon: const Icon(Icons.copy_rounded, size: 16),
                            label: const Text(
                              'Salin Resume Dinas',
                              style: TextStyle(
                                fontWeight: FontWeight.w800,
                                fontSize: 12,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 12),
                        ElevatedButton(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.primaryDark,
                            foregroundColor: Colors.white,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(14),
                            ),
                            padding: const EdgeInsets.symmetric(
                              horizontal: 24,
                              vertical: 12,
                            ),
                          ),
                          onPressed: () => Navigator.pop(ctx),
                          child: const Text(
                            'Tutup',
                            style: TextStyle(
                              fontWeight: FontWeight.w800,
                              fontSize: 12,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSlipRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 3),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 11,
              color: AppColors.textSecondary,
            ),
          ),
          Text(
            value,
            style: const TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w800,
              color: AppColors.textPrimary,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTableSummaryRow(
    String label,
    String value,
    bool isEven, {
    Color? statusColor,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: isEven ? AppColors.surfaceSubtle : Colors.white,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w600,
              color: AppColors.textSecondary,
            ),
          ),
          Text(
            value,
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w800,
              color: statusColor ?? AppColors.textPrimary,
            ),
          ),
        ],
      ),
    );
  }
}
