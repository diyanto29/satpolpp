import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/utils/map_launcher.dart';
import '../../profile/providers/profile_provider.dart';
import '../../report/presentation/report_detail_sheet.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] LINIMASA PATROLI & RIWAYAT GIAT PERSONIL
// ============================================================================
// Menampilkan jejak aktivitas pribadi personil secara kronologis:
// - Sesi Mulai & Selesai Patroli
// - Laporan Kegiatan Lapangan (terhubung ke foto geotag watermark)
// - Log Sinkronisasi GPS Tracking
class TimelineScreen extends ConsumerWidget {
  const TimelineScreen({super.key});

  static void _safeHaptic([String type = 'light']) {
    try {
      if (type == 'selection') {
        HapticFeedback.selectionClick();
      } else {
        HapticFeedback.lightImpact();
      }
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final profileState = ref.watch(profileProvider);
    final logs = profileState.filteredLogs;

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
              'Linimasa Patroli Saya',
              style: TextStyle(
                color: AppColors.textPrimary,
                fontSize: 18,
                fontWeight: FontWeight.w900,
                letterSpacing: -0.3,
              ),
            ),
            Text(
              'Riwayat tugas, rute GPS & laporan kegiatan pribadi',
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
            tooltip: 'Segarkan Linimasa',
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
                    // 1. Ringkasan Singkat Aktivitas
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: AppColors.primaryDark,
                        borderRadius: BorderRadius.circular(22),
                        boxShadow: AppColors.cardShadow,
                      ),
                      child: Row(
                        children: [
                          Container(
                            width: 44,
                            height: 44,
                            decoration: BoxDecoration(
                              color: AppColors.primaryYellow,
                              borderRadius: BorderRadius.circular(14),
                            ),
                            child: const Icon(
                              Icons.timeline_rounded,
                              color: AppColors.primaryDark,
                              size: 24,
                            ),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'REKAM JEJAK PATROLI',
                                  style: TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.w800,
                                    color: AppColors.primaryYellow,
                                    letterSpacing: 0.6,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  '${profileState.workTraceLogs.length} Aktivitas • ${profileState.totalReportsCount} Laporan Giat',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.w900,
                                    color: Colors.white,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    // 2. Filter Kategori Horizontal
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: [
                          _buildFilterChip(
                            ref,
                            'all',
                            'Semua Jejak',
                            profileState.selectedFilter,
                          ),
                          const SizedBox(width: 8),
                          _buildFilterChip(
                            ref,
                            'patrol',
                            'Sesi Patroli',
                            profileState.selectedFilter,
                          ),
                          const SizedBox(width: 8),
                          _buildFilterChip(
                            ref,
                            'reports',
                            'Laporan Giat',
                            profileState.selectedFilter,
                          ),
                          const SizedBox(width: 8),
                          _buildFilterChip(
                            ref,
                            'tracking',
                            'GPS Tracking',
                            profileState.selectedFilter,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    // 3. Daftar Kartu Linimasa
                    if (logs.isEmpty)
                      Container(
                        padding: const EdgeInsets.all(32),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(20),
                          boxShadow: AppColors.cardShadow,
                        ),
                        child: const Center(
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                Icons.history_rounded,
                                size: 38,
                                color: AppColors.textMuted,
                              ),
                              SizedBox(height: 8),
                              Text(
                                'Belum ada catatan linimasa pada filter ini',
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                      )
                    else
                      Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          for (int i = 0; i < logs.length; i++) ...[
                            _buildTraceCard(context, logs[i]),
                            if (i < logs.length - 1) const SizedBox(height: 10),
                          ],
                        ],
                      ),
                  ],
                ),
              ),
      ),
    );
  }

  Widget _buildFilterChip(
    WidgetRef ref,
    String key,
    String label,
    String current,
  ) {
    final isSelected = current == key || (key == 'patrol' && current == 'attendance');
    return GestureDetector(
      onTap: () {
        _safeHaptic('selection');
        ref.read(profileProvider.notifier).setFilter(key);
      },
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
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

  Widget _buildTraceCard(BuildContext context, WorkTraceItem item) {
    IconData icon;
    Color iconColor;
    Color iconBg;

    switch (item.type) {
      case WorkTraceType.checkin:
        icon = Icons.play_arrow_rounded;
        iconColor = AppColors.success;
        iconBg = AppColors.successBg;
        break;
      case WorkTraceType.checkout:
        icon = Icons.stop_rounded;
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
        icon = Icons.notifications_active_rounded;
        iconColor = AppColors.warning;
        iconBg = AppColors.surfaceSubtle;
        break;
    }

    final badgeText = item.statusBadge ?? '';
    final isPositive = badgeText.contains('Diverifikasi') ||
        badgeText.contains('Aktif') ||
        badgeText.contains('Terekam');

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
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: iconBg,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: iconColor, size: 20),
            ),
            const SizedBox(width: 14),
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
                      height: 1.35,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 8),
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
                          '${item.dateFormatted} • ${item.locationName}',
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
                            horizontal: 7,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: isPositive
                                ? AppColors.successBg
                                : AppColors.surfaceSubtle,
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            badgeText,
                            style: TextStyle(
                              fontSize: 9,
                              fontWeight: FontWeight.w800,
                              color: isPositive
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
            _buildModalRow('Lokasi / Sektor', item.locationName),
            if (lat != null && lng != null)
              _buildModalRow(
                'Koordinat GPS',
                '${lat.toStringAsFixed(6)}, ${lng.toStringAsFixed(6)}',
              ),
            if (badge != null && badge.isNotEmpty)
              _buildModalRow('Status', badge),
            const SizedBox(height: 6),
            const Text(
              'Keterangan:',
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
}
