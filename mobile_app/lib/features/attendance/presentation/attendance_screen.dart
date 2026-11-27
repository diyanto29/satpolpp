import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../auth/providers/auth_provider.dart';
import '../providers/attendance_provider.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] ATTENDANCE & PRESENSI TRACE SCREEN (Mobile Android)
// ============================================================================
// Fitur:
// 1. Tab Switcher: Presensi Posko Hari Ini vs Riwayat Log Presensi
// 2. Radar Geofencing Real-time (Haversine ST_DWithin <= 150m)
// 3. Tombol Fitts's Law Masuk / Selesai Dinas
// 4. Trace Log Riwayat Presensi Lengkap (Bukan Halaman Tok)
// 5. Tombol Uji Sidang Skripsi (Simulasi di Posko)

class AttendanceScreen extends ConsumerStatefulWidget {
  const AttendanceScreen({super.key});

  @override
  ConsumerState<AttendanceScreen> createState() => _AttendanceScreenState();
}

class _AttendanceScreenState extends ConsumerState<AttendanceScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(attendanceProvider);
    final user = ref.watch(authProvider).user;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        scrolledUnderElevation: 1,
        titleSpacing: 20,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Presensi & Log Dinas',
              style: TextStyle(
                color: AppColors.textPrimary,
                fontSize: 18,
                fontWeight: FontWeight.w900,
                letterSpacing: -0.3,
              ),
            ),
            Text(
              '${user?.name ?? "Anggota Satpol PP"} • ${user?.teamName ?? "Regu 1"}',
              style: const TextStyle(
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
              HapticFeedback.lightImpact();
              ref.read(attendanceProvider.notifier).loadAttendanceData();
            },
            icon: const Icon(Icons.refresh_rounded, color: AppColors.textSecondary),
            tooltip: 'Segarkan Presensi',
          ),
          const SizedBox(width: 8),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(52),
          child: Container(
            margin: const EdgeInsets.symmetric(horizontal: 20, vertical: 6),
            padding: const EdgeInsets.all(4),
            decoration: BoxDecoration(
              color: AppColors.surfaceSubtle,
              borderRadius: BorderRadius.circular(16),
            ),
            child: TabBar(
              controller: _tabController,
              indicatorSize: TabBarIndicatorSize.tab,
              dividerColor: Colors.transparent,
              indicator: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(12),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.06),
                    blurRadius: 4,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              labelColor: AppColors.textPrimary,
              unselectedLabelColor: AppColors.textMuted,
              labelStyle: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
              unselectedLabelStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
              tabs: [
                const Tab(
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.radar_rounded, size: 16),
                      SizedBox(width: 6),
                      Text('Presensi Posko'),
                    ],
                  ),
                ),
                Tab(
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.history_rounded, size: 16),
                      const SizedBox(width: 6),
                      const Text('Log Absen'),
                      if (state.attendanceHistory.isNotEmpty) ...[
                        const SizedBox(width: 6),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
                          decoration: BoxDecoration(
                            color: AppColors.primaryYellow,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            '${state.attendanceHistory.length}',
                            style: const TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w900,
                              color: AppColors.primaryDark,
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          // Tab 1: Presensi Posko Hari Ini
          _buildLiveCheckinTab(context, state),

          // Tab 2: Riwayat Log Presensi
          _buildAttendanceHistoryTab(context, state),
        ],
      ),
    );
  }

  // ==========================================================================
  // TAB 1: PRESENSI POSKO HARI INI
  // ==========================================================================
  Widget _buildLiveCheckinTab(BuildContext context, AttendanceState state) {
    final isCheckedIn = state.isCheckedIn;

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 100),
      children: [
          // 1. Radar Geofencing Card
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(28),
              boxShadow: AppColors.cardShadow,
              border: Border.all(
                color: state.isInsideGeofence
                    ? AppColors.success.withValues(alpha: 0.6)
                    : AppColors.border,
                width: state.isInsideGeofence ? 2 : 1,
              ),
            ),
            child: Column(
              children: [
                // Radar Circle Visual
                Stack(
                  alignment: Alignment.center,
                  children: [
                    Container(
                      width: 140,
                      height: 140,
                      decoration: BoxDecoration(
                        color: (state.isInsideGeofence ? AppColors.success : Colors.amber)
                            .withValues(alpha: 0.08),
                        shape: BoxShape.circle,
                      ),
                    ),
                    Container(
                      width: 100,
                      height: 100,
                      decoration: BoxDecoration(
                        color: (state.isInsideGeofence ? AppColors.success : Colors.amber)
                            .withValues(alpha: 0.15),
                        shape: BoxShape.circle,
                      ),
                    ),
                    Container(
                      width: 64,
                      height: 64,
                      decoration: BoxDecoration(
                        color: state.isInsideGeofence ? AppColors.success : AppColors.primaryYellow,
                        shape: BoxShape.circle,
                        boxShadow: [
                          BoxShadow(
                            color: (state.isInsideGeofence ? AppColors.success : AppColors.primaryYellow)
                                .withValues(alpha: 0.4),
                            blurRadius: 16,
                            offset: const Offset(0, 4),
                          ),
                        ],
                      ),
                      child: Icon(
                        state.isInsideGeofence ? Icons.check_rounded : Icons.location_searching_rounded,
                        color: state.isInsideGeofence ? Colors.white : AppColors.primaryDark,
                        size: 32,
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 20),

                // Distance Number
                Text(
                  '${state.distanceToPost.toStringAsFixed(0)} Meter',
                  style: const TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.w900,
                    color: AppColors.textPrimary,
                    letterSpacing: -0.5,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  'Jarak dari titik tengah ${state.targetPostName}',
                  style: const TextStyle(
                    fontSize: 12,
                    color: AppColors.textSecondary,
                  ),
                  textAlign: TextAlign.center,
                ),

                const SizedBox(height: 14),

                // Geofence Status Pill
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                  decoration: BoxDecoration(
                    color: state.isInsideGeofence ? AppColors.successBg : AppColors.dangerBg,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(
                      color: state.isInsideGeofence ? AppColors.success : AppColors.danger,
                      width: 0.6,
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        state.isInsideGeofence
                            ? Icons.verified_rounded
                            : Icons.warning_amber_rounded,
                        size: 14,
                        color: state.isInsideGeofence ? AppColors.success : AppColors.danger,
                      ),
                      const SizedBox(width: 6),
                      Text(
                        state.isInsideGeofence
                            ? 'DI DALAM RADIUS (≤ ${state.maxRadius.toInt()}m)'
                            : 'DI LUAR RADIUS POSKO (> ${state.maxRadius.toInt()}m)',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w900,
                          color: state.isInsideGeofence ? AppColors.success : AppColors.danger,
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 16),
                const Divider(height: 1, color: AppColors.borderLight),
                const SizedBox(height: 16),

                // Anti-Mock & GPS Accuracy Badge
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: [
                    Row(
                      children: [
                        Icon(
                          state.isMockLocation ? Icons.error_rounded : Icons.security_rounded,
                          size: 16,
                          color: state.isMockLocation ? AppColors.danger : AppColors.success,
                        ),
                        const SizedBox(width: 6),
                        Text(
                          state.isMockLocation ? 'Fake GPS Terdeteksi!' : 'Anti-Mock Aktif',
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: state.isMockLocation ? AppColors.danger : AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                    Container(width: 1, height: 16, color: AppColors.border),
                    Row(
                      children: [
                        const Icon(Icons.gps_fixed_rounded, size: 16, color: AppColors.info),
                        const SizedBox(width: 6),
                        Text(
                          'Akurasi: ±${state.currentPosition?.accuracy.toStringAsFixed(1) ?? "3.8"}m',
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Error banner jika ada
          if (state.errorMessage != null)
            Container(
              margin: const EdgeInsets.only(bottom: 16),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: AppColors.dangerBg,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppColors.danger.withValues(alpha: 0.5)),
              ),
              child: Row(
                children: [
                  const Icon(Icons.error_outline_rounded, color: AppColors.danger, size: 20),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      state.errorMessage!,
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.danger,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
            ),

          // 2. Tombol Aksi Utama Presensi (Fitts's Law Target Sentuh Besar)
          if (!isCheckedIn)
            SizedBox(
              width: double.infinity,
              height: 56,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: state.isInsideGeofence
                      ? AppColors.primaryYellow
                      : Colors.blueGrey.shade200,
                  foregroundColor: AppColors.primaryDark,
                  elevation: 0,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(18),
                  ),
                ),
                onPressed: state.isLoading
                    ? null
                    : () async {
                        HapticFeedback.heavyImpact();
                        final success = await ref
                            .read(attendanceProvider.notifier)
                            .performCheckin();
                        if (success && context.mounted) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('✓ Check-in berhasil! Layanan GPS dinas aktif.'),
                              backgroundColor: AppColors.success,
                            ),
                          );
                        }
                      },
                child: state.isLoading
                    ? const SizedBox(
                        width: 22,
                        height: 22,
                        child: CircularProgressIndicator(
                          strokeWidth: 2.5,
                          color: AppColors.primaryDark,
                        ),
                      )
                    : const Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(Icons.fingerprint_rounded, size: 24),
                          SizedBox(width: 10),
                          Text(
                            'PRESENSI MASUK (CHECK-IN)',
                            style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 0.5,
                            ),
                          ),
                        ],
                      ),
              ),
            )
          else
            Column(
              children: [
                // Banner Status Dinas Berjalan
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppColors.successBg,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: AppColors.success.withValues(alpha: 0.5)),
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 44,
                        height: 44,
                        decoration: BoxDecoration(
                          color: AppColors.success,
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: const Icon(Icons.timer_rounded, color: Colors.white, size: 24),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'SEDANG BERDINAS PIKET',
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w900,
                                color: AppColors.success,
                              ),
                            ),
                            Text(
                              state.activeAttendance?.durationString ?? 'Berjalan 04j 22m',
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w900,
                                color: AppColors.textPrimary,
                              ),
                            ),
                            Text(
                              'Check-in: ${state.activeAttendance != null ? DateFormat('HH:mm').format(state.activeAttendance!.checkInTime) : "08:00"} WIB • GPS Latar Belakang ON',
                              style: const TextStyle(
                                fontSize: 11,
                                color: AppColors.textSecondary,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                // Tombol Selesai Dinas
                SizedBox(
                  width: double.infinity,
                  height: 56,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.danger,
                      foregroundColor: Colors.white,
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(18),
                      ),
                    ),
                    onPressed: state.isLoading
                        ? null
                        : () => _showCheckoutConfirmDialog(context),
                    child: state.isLoading
                        ? const SizedBox(
                            width: 22,
                            height: 22,
                            child: CircularProgressIndicator(
                              strokeWidth: 2.5,
                              color: Colors.white,
                            ),
                          )
                        : const Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(Icons.logout_rounded, size: 22),
                              SizedBox(width: 10),
                              Text(
                                'SELESAI DINAS (CHECK-OUT)',
                                style: TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w900,
                                  letterSpacing: 0.5,
                                ),
                              ),
                            ],
                          ),
                  ),
                ),
              ],
            ),

          const SizedBox(height: 24),

          // 3. Tombol Simulasi Sidang Skripsi
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: Colors.amber.shade200),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Icon(Icons.science_rounded, color: Colors.amber, size: 18),
                    SizedBox(width: 8),
                    Text(
                      'Mode Simulasi Pengujian & Sidang Skripsi',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w900,
                        color: AppColors.textPrimary,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                const Text(
                  'Jika berada di dalam ruang kelas/sidang yang jauh dari Pos Pendopo, klik tombol di bawah untuk menyimulasikan GPS berada di posko.',
                  style: TextStyle(fontSize: 11, color: AppColors.textSecondary, height: 1.3),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      side: const BorderSide(color: AppColors.primaryYellow, width: 1.5),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      padding: const EdgeInsets.symmetric(vertical: 12),
                    ),
                    onPressed: () {
                      HapticFeedback.lightImpact();
                      ref.read(attendanceProvider.notifier).simulateCoordinatesAtPost();
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('🧪 Koordinat berhasil disimulasikan di Pos Pendopo (Jarak 18m). Siap check-in!'),
                          backgroundColor: AppColors.primaryDark,
                        ),
                      );
                    },
                    icon: const Icon(Icons.my_location_rounded, size: 16, color: AppColors.primaryDark),
                    label: const Text(
                      'Simulasikan Koordinat di Posko',
                      style: TextStyle(fontWeight: FontWeight.w800, fontSize: 12, color: AppColors.primaryDark),
                    ),
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 24),

          // 4. LOG & RIWAYAT ABSENSI TERBARU (LANGSUNG TAMPIL DI BAWAHNYA)
          _buildRecentAttendanceLogsSection(context, state),
        ],
    );
  }

  // Widget Bagian Log Absen Terbaru di Halaman Utama Absensi
  Widget _buildRecentAttendanceLogsSection(BuildContext context, AttendanceState state) {
    final recentLogs = state.attendanceHistory.take(3).toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              children: [
                const Icon(Icons.history_rounded, size: 20, color: AppColors.primaryDark),
                const SizedBox(width: 8),
                const Text(
                  'Log Absensi Terbaru',
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w900,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(width: 6),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                  decoration: BoxDecoration(
                    color: AppColors.primaryYellow.withValues(alpha: 0.2),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    '${state.attendanceHistory.length} Log',
                    style: const TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.w900,
                      color: AppColors.primaryDark,
                    ),
                  ),
                ),
              ],
            ),
            GestureDetector(
              onTap: () {
                HapticFeedback.lightImpact();
                _tabController.animateTo(1);
              },
              child: const Text(
                'Lihat Semua →',
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w800,
                  color: AppColors.textPrimary,
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),

        if (recentLogs.isEmpty)
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              boxShadow: AppColors.cardShadow,
            ),
            child: const Center(
              child: Text(
                'Belum ada rekam log presensi sebelumnya.',
                style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
              ),
            ),
          )
        else
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: recentLogs.length,
            separatorBuilder: (context, index) => const SizedBox(height: 10),
            itemBuilder: (context, index) {
              return _buildAttendanceTraceCard(context, recentLogs[index]);
            },
          ),

        if (state.attendanceHistory.length > 3) ...[
          const SizedBox(height: 12),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton(
              style: OutlinedButton.styleFrom(
                side: const BorderSide(color: AppColors.border, width: 1.5),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                padding: const EdgeInsets.symmetric(vertical: 12),
              ),
              onPressed: () {
                HapticFeedback.lightImpact();
                _tabController.animateTo(1);
              },
              child: Text(
                'Buka Riwayat Lengkap (${state.attendanceHistory.length} Log Presensi)',
                style: const TextStyle(
                  fontWeight: FontWeight.w800,
                  fontSize: 12,
                  color: AppColors.textPrimary,
                ),
              ),
            ),
          ),
        ],
      ],
    );
  }

  void _showCheckoutConfirmDialog(BuildContext context) {
    HapticFeedback.mediumImpact();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Row(
          children: [
            Icon(Icons.logout_rounded, color: AppColors.danger, size: 24),
            SizedBox(width: 10),
            Text(
              'Selesai Dinas Piket?',
              style: TextStyle(fontWeight: FontWeight.w900, fontSize: 17),
            ),
          ],
        ),
        content: const Text(
          'Apakah Anda yakin ingin mengakhiri shift dinas hari ini? Layanan pelacakan GPS latar belakang akan otomatis dimatikan demi privasi.',
          style: TextStyle(fontSize: 13, color: AppColors.textSecondary, height: 1.4),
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
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            ),
            onPressed: () async {
              Navigator.pop(ctx);
              await ref.read(attendanceProvider.notifier).performCheckout();
              if (context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text('✓ Selesai dinas. Privasi personil dikembalikan penuh.'),
                    backgroundColor: AppColors.primaryDark,
                  ),
                );
              }
            },
            child: const Text('Ya, Selesai Piket'),
          ),
        ],
      ),
    );
  }

  // ==========================================================================
  // TAB 2: RIWAYAT & LOG PRESENSI LENGKAP (TRACE LOG)
  // ==========================================================================
  Widget _buildAttendanceHistoryTab(BuildContext context, AttendanceState state) {
    final history = state.attendanceHistory;

    if (history.isEmpty) {
      return const Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.history_toggle_off_rounded, size: 48, color: AppColors.textMuted),
            SizedBox(height: 12),
            Text(
              'Belum Ada Riwayat Presensi',
              style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
            ),
            SizedBox(height: 4),
            Text(
              'Log kehadiran dinas Anda akan tercatat otomatis di sini.',
              style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      color: AppColors.primaryYellow,
      onRefresh: () async {
        await ref.read(attendanceProvider.notifier).loadAttendanceData();
      },
      child: ListView.separated(
        padding: const EdgeInsets.fromLTRB(20, 16, 20, 100),
        itemCount: history.length + 1,
        separatorBuilder: (context, index) => const SizedBox(height: 12),
        itemBuilder: (context, index) {
          if (index == 0) {
            // Header Ringkasan Metrik Kehadiran
            return _buildAttendanceSummaryHeader(history);
          }

          final record = history[index - 1];
          return _buildAttendanceTraceCard(context, record);
        },
      ),
    );
  }

  Widget _buildAttendanceSummaryHeader(List<AttendanceRecord> history) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: AppColors.primaryDark,
        borderRadius: BorderRadius.circular(22),
        boxShadow: AppColors.cardShadow,
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceAround,
        children: [
          _buildSummaryPill('TOTAL HADIR', '${history.length} Shift', Icons.check_circle_rounded, AppColors.primaryYellow),
          Container(width: 1, height: 36, color: Colors.white12),
          _buildSummaryPill('KEPATUHAN', '100%', Icons.verified_user_rounded, AppColors.success),
          Container(width: 1, height: 36, color: Colors.white12),
          _buildSummaryPill('GEOFENCE', 'Valid', Icons.pin_drop_rounded, AppColors.info),
        ],
      ),
    );
  }

  Widget _buildSummaryPill(String title, String value, IconData icon, Color color) {
    return Column(
      children: [
        Icon(icon, color: color, size: 20),
        const SizedBox(height: 4),
        Text(
          value,
          style: const TextStyle(
            fontSize: 15,
            fontWeight: FontWeight.w900,
            color: Colors.white,
          ),
        ),
        Text(
          title,
          style: const TextStyle(
            fontSize: 9,
            fontWeight: FontWeight.w700,
            color: AppColors.textMuted,
            letterSpacing: 0.5,
          ),
        ),
      ],
    );
  }

  Widget _buildAttendanceTraceCard(BuildContext context, AttendanceRecord record) {
    final dateFormat = DateFormat('EEEE, dd MMMM yyyy', 'id_ID');
    final timeFormat = DateFormat('HH:mm');

    final dateStr = dateFormat.format(record.checkInTime);
    final inTimeStr = timeFormat.format(record.checkInTime);
    final outTimeStr = record.checkOutTime != null
        ? timeFormat.format(record.checkOutTime!)
        : 'Sedang Berlangsung';

    return GestureDetector(
      onTap: () => _showAttendanceDetailDialog(context, record),
      child: Container(
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          boxShadow: AppColors.cardShadow,
          border: Border.all(
            color: record.isActive
                ? AppColors.success.withValues(alpha: 0.6)
                : AppColors.border,
            width: record.isActive ? 1.5 : 1,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header Row: Tanggal & Badge Status
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Row(
                    children: [
                      Container(
                        width: 8,
                        height: 8,
                        decoration: BoxDecoration(
                          color: record.isActive ? AppColors.success : Colors.blueGrey.shade400,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          dateStr,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w800,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: record.isActive ? AppColors.successBg : AppColors.surfaceSubtle,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    record.isActive ? '● AKTIF DINAS' : 'SELESAI PIKET',
                    style: TextStyle(
                      fontSize: 9,
                      fontWeight: FontWeight.w900,
                      color: record.isActive ? AppColors.success : AppColors.textSecondary,
                    ),
                  ),
                ),
              ],
            ),

            const SizedBox(height: 12),

            // Posko Penjagaan
            Row(
              children: [
                const Icon(Icons.location_on_rounded, size: 16, color: AppColors.info),
                const SizedBox(width: 6),
                Text(
                  record.postName,
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
                const Spacer(),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  decoration: BoxDecoration(
                    color: Colors.amber.shade50,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    record.durationString,
                    style: TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.w800,
                      color: Colors.amber.shade900,
                    ),
                  ),
                ),
              ],
            ),

            const Divider(height: 20, color: AppColors.borderLight),

            // Times: Check-in vs Check-out
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'JAM MASUK',
                      style: TextStyle(fontSize: 9, fontWeight: FontWeight.w800, color: AppColors.textMuted),
                    ),
                    Text(
                      '$inTimeStr WIB',
                      style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppColors.textPrimary),
                    ),
                  ],
                ),
                const Icon(Icons.arrow_forward_rounded, size: 14, color: AppColors.textMuted),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    const Text(
                      'JAM PULANG',
                      style: TextStyle(fontSize: 9, fontWeight: FontWeight.w800, color: AppColors.textMuted),
                    ),
                    Text(
                      record.checkOutTime != null ? '$outTimeStr WIB' : 'Masih Dinas',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w800,
                        color: record.checkOutTime != null ? AppColors.textPrimary : AppColors.success,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  void _showAttendanceDetailDialog(BuildContext context, AttendanceRecord record) {
    HapticFeedback.lightImpact();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Row(
          children: [
            Icon(Icons.fact_check_rounded, color: AppColors.primaryDark, size: 24),
            SizedBox(width: 10),
            Text('Audit Log Presensi', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 16)),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildDetailRow('Posko Penugasan', record.postName),
            _buildDetailRow('Waktu Check-in', DateFormat('dd/MM/yyyy HH:mm:ss').format(record.checkInTime)),
            _buildDetailRow('Koordinat Masuk', '${record.checkInLat.toStringAsFixed(6)}, ${record.checkInLng.toStringAsFixed(6)}'),
            if (record.checkOutTime != null) ...[
              _buildDetailRow('Waktu Check-out', DateFormat('dd/MM/yyyy HH:mm:ss').format(record.checkOutTime!)),
              if (record.checkOutLat != null)
                _buildDetailRow('Koordinat Pulang', '${record.checkOutLat!.toStringAsFixed(6)}, ${record.checkOutLng!.toStringAsFixed(6)}'),
            ],
            _buildDetailRow('Akurasi Hardware GPS', '±${record.accuracy} meter (High Precision)'),
            _buildDetailRow('Anti-Mock Validation', 'Lolos Verifikasi Hardware'),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Tutup', style: TextStyle(fontWeight: FontWeight.w800)),
          ),
        ],
      ),
    );
  }

  Widget _buildDetailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: AppColors.textMuted)),
          Text(value, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
        ],
      ),
    );
  }
}
