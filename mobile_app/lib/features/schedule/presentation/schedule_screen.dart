import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/utils/map_launcher.dart';
import '../../auth/providers/auth_provider.dart';
import '../providers/schedule_provider.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] JADWAL & ROSTER DINAS SCREEN (Mobile Android)
// ============================================================================
// Fitur:
// 1. Kalender Strip Mingguan Interaktif (Pilih tanggal untuk cek shift)
// 2. Kartu Penugasan Shift Hari Ini (Pos Pendopo / Pos Mako)
// 3. Status Regu (Regu 1 s/d 8) & Alur Kerja Dinas
// 4. Rekan Piket Se-Regu (Daftar anggota lapangan se-shift)
// 5. Roster Lengkap 8 Regu Operasional Satpol PP Indramayu

class ScheduleScreen extends ConsumerWidget {
  const ScheduleScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final scheduleState = ref.watch(scheduleProvider);
    final user = ref.watch(authProvider).user;

    final selectedSched = scheduleState.selectedSchedule;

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
            Row(
              children: [
                const Text(
                  'Jadwal & Roster Dinas',
                  style: TextStyle(
                    color: AppColors.textPrimary,
                    fontSize: 18,
                    fontWeight: FontWeight.w900,
                    letterSpacing: -0.3,
                  ),
                ),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 2,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.primaryYellow.withValues(alpha: 0.2),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(
                      color: AppColors.primaryYellow.withValues(alpha: 0.6),
                    ),
                  ),
                  child: const Text(
                    '8 REGU',
                    style: TextStyle(
                      color: AppColors.textPrimary,
                      fontSize: 10,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                ),
              ],
            ),
            Text(
              user?.teamName ?? 'Regu 1 (Pos Pendopo)',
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
              ref.read(scheduleProvider.notifier).loadSchedules();
            },
            icon: const Icon(
              Icons.refresh_rounded,
              color: AppColors.textSecondary,
            ),
            tooltip: 'Segarkan Jadwal',
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: SafeArea(
        child: scheduleState.isLoading
            ? const Center(
                child: CircularProgressIndicator(color: AppColors.primaryYellow),
              )
            : RefreshIndicator(
                color: AppColors.primaryYellow,
                onRefresh: () async {
                  await ref.read(scheduleProvider.notifier).loadSchedules();
                },
                child: ListView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  padding: const EdgeInsets.fromLTRB(20, 16, 20, 100),
                  children: [
                    // 1. Horizontal Weekly Date Strip
                    _buildWeeklyDateStrip(context, ref, scheduleState),
                    const SizedBox(height: 20),

                    // 2. Kartu Detail Shift Terpilih
                    if (selectedSched != null)
                      _buildShiftDetailCard(context, selectedSched)
                    else
                      _buildNoShiftCard(),

                    const SizedBox(height: 24),

                    // 3. Roster Rotasi 8 Regu Hari Ini
                    _buildRosterEightTeamsCard(),

                    const SizedBox(height: 24),

                    // 4. Rekan Se-Regu yang Bertugas Bersama
                    _buildTeamPartnersSection(
                      context,
                      scheduleState.teamPartners,
                    ),
                  ],
                ),
              ),
      ),
    );
  }

  // Widget 1: Horizontal Weekly Date Strip
  Widget _buildWeeklyDateStrip(
    BuildContext context,
    WidgetRef ref,
    ScheduleState state,
  ) {
    final now = DateTime.now();
    final startOfWeek = now.subtract(Duration(days: now.weekday - 1));
    final days = List.generate(7, (i) => startOfWeek.add(Duration(days: i)));

    final dayNames = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text(
              'PILIH HARI PIKET',
              style: TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w800,
                color: AppColors.textMuted,
                letterSpacing: 0.5,
              ),
            ),
            Text(
              DateFormat('MMMM yyyy', 'id_ID').format(state.selectedDate),
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w700,
                color: AppColors.textSecondary,
              ),
            ),
          ],
        ),
        const SizedBox(height: 10),
        SizedBox(
          height: 74,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: days.length,
            separatorBuilder: (context, index) => const SizedBox(width: 8),
            itemBuilder: (context, index) {
              final date = days[index];
              final isSelected =
                  date.year == state.selectedDate.year &&
                  date.month == state.selectedDate.month &&
                  date.day == state.selectedDate.day;
              final isToday =
                  date.year == now.year &&
                  date.month == now.month &&
                  date.day == now.day;

              return GestureDetector(
                onTap: () {
                  HapticFeedback.selectionClick();
                  ref.read(scheduleProvider.notifier).selectDate(date);
                },
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  width: 50,
                  decoration: BoxDecoration(
                    color: isSelected
                        ? AppColors.primaryYellow
                        : (isToday ? Colors.amber.shade50 : Colors.white),
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(
                      color: isSelected
                          ? AppColors.primaryYellow
                          : (isToday
                                ? Colors.amber.shade200
                                : AppColors.border),
                      width: isSelected ? 2 : 1,
                    ),
                    boxShadow: isSelected
                        ? [
                            BoxShadow(
                              color: AppColors.primaryYellow.withValues(
                                alpha: 0.4,
                              ),
                              blurRadius: 10,
                              offset: const Offset(0, 4),
                            ),
                          ]
                        : AppColors.cardShadow,
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        dayNames[index],
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: isSelected
                              ? FontWeight.w900
                              : FontWeight.w600,
                          color: isSelected
                              ? AppColors.primaryDark
                              : (isToday
                                    ? Colors.amber.shade900
                                    : AppColors.textMuted),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '${date.day}',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w900,
                          color: isSelected
                              ? AppColors.primaryDark
                              : AppColors.textPrimary,
                        ),
                      ),
                      if (isToday)
                        Container(
                          width: 4,
                          height: 4,
                          margin: const EdgeInsets.only(top: 2),
                          decoration: BoxDecoration(
                            color: isSelected
                                ? AppColors.primaryDark
                                : AppColors.danger,
                            shape: BoxShape.circle,
                          ),
                        ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  // Widget 2: Shift Detail Card
  Widget _buildShiftDetailCard(BuildContext context, ScheduleItem sched) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        boxShadow: AppColors.cardShadow,
        border: Border.all(
          color: sched.isToday
              ? AppColors.primaryYellow.withValues(alpha: 0.8)
              : AppColors.border,
          width: sched.isToday ? 2 : 1,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Shift Card
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
            decoration: BoxDecoration(
              color: sched.isToday
                  ? AppColors.primaryYellow.withValues(alpha: 0.15)
                  : AppColors.surfaceSubtle,
              borderRadius: const BorderRadius.vertical(
                top: Radius.circular(22),
              ),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Row(
                    children: [
                      Icon(
                        sched.shiftName.contains('Pagi')
                            ? Icons.wb_sunny_rounded
                            : Icons.nights_stay_rounded,
                        size: 20,
                        color: sched.shiftName.contains('Pagi')
                            ? Colors.amber.shade700
                            : Colors.indigo.shade600,
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          sched.shiftName,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w900,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: sched.isToday
                        ? AppColors.successBg
                        : AppColors.infoBg,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(
                      color: sched.isToday ? AppColors.success : AppColors.info,
                      width: 0.5,
                    ),
                  ),
                  child: Text(
                    sched.isToday ? '● HARI INI' : 'TERJADWAL',
                    style: TextStyle(
                      fontSize: 10,
                      fontWeight: FontWeight.w900,
                      color: sched.isToday ? AppColors.success : AppColors.info,
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Body Shift Details
          Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Jam Dinas
                Row(
                  children: [
                    Container(
                      width: 38,
                      height: 38,
                      decoration: BoxDecoration(
                        color: Colors.amber.shade50,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(
                        Icons.access_time_filled_rounded,
                        color: Colors.amber,
                        size: 20,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'WAKTU PENUGASAN',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w800,
                            color: AppColors.textMuted,
                          ),
                        ),
                        Text(
                          sched.shiftTime,
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w800,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),

                const Divider(height: 24, color: AppColors.border),

                // Posko Penjagaan
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 38,
                      height: 38,
                      decoration: BoxDecoration(
                        color: Colors.blue.shade50,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(
                        Icons.location_on_rounded,
                        color: AppColors.info,
                        size: 20,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'POSKO PENUGASAN',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w800,
                              color: AppColors.textMuted,
                            ),
                          ),
                          Text(
                            sched.postLocationName,
                            style: const TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w800,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            sched.postAddress,
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.textSecondary,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: Colors.blue.shade50,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              'Radius Geofencing: ≤ ${sched.postRadius}m',
                              style: TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: Colors.blue.shade800,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),

                const Divider(height: 24, color: AppColors.border),

                // Instruksi Khusus
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 38,
                      height: 38,
                      decoration: BoxDecoration(
                        color: Colors.purple.shade50,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(
                        Icons.assignment_rounded,
                        color: AppColors.purple,
                        size: 20,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'INSTRUKSI OPERASIONAL',
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w800,
                              color: AppColors.textMuted,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            sched.notes,
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.textSecondary,
                              height: 1.4,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),

                const Divider(height: 24, color: AppColors.border),

                // Target Tilok Wajib Patroli Sektor Terhubung
                Builder(
                  builder: (context) {
                    final isMako =
                        sched.postLocationName.toLowerCase().contains('mako') ||
                        (sched.teamId % 2 == 0);
                    final sectorTiloks = isMako
                        ? [
                            {
                              'id': '3',
                              'name': 'Tilok 3: Sport Centre Singalodra',
                              'desc': 'Pusat olahraga & keramaian pemuda',
                              'radius': '70m',
                              'priority': 'Sedang',
                              'lat': -6.340200,
                              'lng': 108.318800,
                            },
                            {
                              'id': '4',
                              'name': 'Tilok 4: Bundaran Simpang Lima',
                              'desc':
                                  'Tugu Mangga, pantauan reklame & trantibum',
                              'radius': '70m',
                              'priority': 'Tinggi',
                              'lat': -6.335500,
                              'lng': 108.331200,
                            },
                          ]
                        : [
                            {
                              'id': '1',
                              'name': 'Tilok 1: Taman Cimanuk',
                              'desc': 'Area publik Kali Cimanuk & kuliner',
                              'radius': '60m',
                              'priority': 'Tinggi',
                              'lat': -6.326800,
                              'lng': 108.324200,
                            },
                            {
                              'id': '2',
                              'name': 'Tilok 2: Pasar Baru Indramayu',
                              'desc':
                                  'Pantauan penertiban PKL trotoar Jl. Sudirman',
                              'radius': '80m',
                              'priority': 'Sedang',
                              'lat': -6.329100,
                              'lng': 108.325500,
                            },
                          ];

                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Row(
                                children: [
                                  const Icon(
                                    Icons.radar_rounded,
                                    size: 16,
                                    color: Colors.amber,
                                  ),
                                  const SizedBox(width: 6),
                                  Expanded(
                                    child: Text(
                                      'TARGET TILOK PATROLI SEKTOR ${isMako ? "MAKO" : "PENDOPO"}',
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
                                ],
                              ),
                            ),
                            const SizedBox(width: 8),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 6,
                                vertical: 2,
                              ),
                              decoration: BoxDecoration(
                                color: AppColors.primaryYellow.withValues(
                                  alpha: 0.2,
                                ),
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: const Text(
                                'Zonasi Sektor Terhubung',
                                style: TextStyle(
                                  fontSize: 8,
                                  fontWeight: FontWeight.w900,
                                  color: AppColors.primaryDark,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 10),
                        ...sectorTiloks.map((tilok) {
                          return Container(
                            margin: const EdgeInsets.only(bottom: 8),
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: AppColors.background,
                              borderRadius: BorderRadius.circular(14),
                              border: Border.all(color: AppColors.border),
                            ),
                            child: Row(
                              children: [
                                Container(
                                  width: 32,
                                  height: 32,
                                  decoration: BoxDecoration(
                                    color: Colors.amber.shade100,
                                    borderRadius: BorderRadius.circular(10),
                                  ),
                                  child: Center(
                                    child: Text(
                                      tilok['id'] as String,
                                      style: TextStyle(
                                        fontSize: 13,
                                        fontWeight: FontWeight.w900,
                                        color: Colors.amber.shade900,
                                      ),
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 10),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        tilok['name'] as String,
                                        style: const TextStyle(
                                          fontSize: 12,
                                          fontWeight: FontWeight.w800,
                                          color: AppColors.textPrimary,
                                        ),
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        tilok['desc'] as String,
                                        style: const TextStyle(
                                          fontSize: 10,
                                          color: AppColors.textSecondary,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                const SizedBox(width: 6),
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.end,
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 6,
                                        vertical: 2,
                                      ),
                                      decoration: BoxDecoration(
                                        color: Colors.white,
                                        borderRadius: BorderRadius.circular(6),
                                        border: Border.all(
                                          color: AppColors.border,
                                        ),
                                      ),
                                      child: Text(
                                        'R: ${tilok['radius']}',
                                        style: const TextStyle(
                                          fontSize: 9,
                                          fontWeight: FontWeight.w700,
                                          color: AppColors.textMuted,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(height: 4),
                                    GestureDetector(
                                      onTap: () {
                                        HapticFeedback.lightImpact();
                                        MapLauncher.openDirections(
                                          latitude: tilok['lat'] as double,
                                          longitude: tilok['lng'] as double,
                                          label: tilok['name'] as String,
                                        );
                                      },
                                      child: Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 8,
                                          vertical: 3,
                                        ),
                                        decoration: BoxDecoration(
                                          color: AppColors.primaryYellow,
                                          borderRadius: BorderRadius.circular(
                                            6,
                                          ),
                                        ),
                                        child: const Row(
                                          mainAxisSize: MainAxisSize.min,
                                          children: [
                                            Icon(
                                              Icons.directions_rounded,
                                              size: 10,
                                              color: AppColors.primaryDark,
                                            ),
                                            SizedBox(width: 2),
                                            Text(
                                              'Rute',
                                              style: TextStyle(
                                                fontSize: 9,
                                                fontWeight: FontWeight.w900,
                                                color: AppColors.primaryDark,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          );
                        }),
                      ],
                    );
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // Widget 3: Roster 8 Regu Sepekan
  Widget _buildRosterEightTeamsCard() {
    final rosterData = [
      {
        'regu': 'Regu 1',
        'pos': 'Pos Pendopo',
        'shift': 'Pagi (08:00 - 20:00)',
        'status': 'Aktif Dinas',
        'color': AppColors.success,
      },
      {
        'regu': 'Regu 2',
        'pos': 'Pos Pendopo',
        'shift': 'Pagi (08:00 - 20:00)',
        'status': 'Aktif Dinas',
        'color': AppColors.success,
      },
      {
        'regu': 'Regu 3',
        'pos': 'Pos Pendopo',
        'shift': 'Malam (20:00 - 08:00)',
        'status': 'Siaga Malam',
        'color': AppColors.info,
      },
      {
        'regu': 'Regu 4',
        'pos': 'Pos Pendopo',
        'shift': 'Malam (20:00 - 08:00)',
        'status': 'Siaga Malam',
        'color': AppColors.info,
      },
      {
        'regu': 'Regu 5',
        'pos': 'Markas Komando',
        'shift': 'Cadangan Operasional',
        'status': 'On Call Standby',
        'color': AppColors.warning,
      },
      {
        'regu': 'Regu 6',
        'pos': 'Markas Komando',
        'shift': 'Cadangan Operasional',
        'status': 'On Call Standby',
        'color': AppColors.warning,
      },
      {
        'regu': 'Regu 7',
        'pos': '-',
        'shift': 'Lepas Piket',
        'status': 'Libur Dinas',
        'color': AppColors.textMuted,
      },
      {
        'regu': 'Regu 8',
        'pos': '-',
        'shift': 'Lepas Piket',
        'status': 'Libur Dinas',
        'color': AppColors.textMuted,
      },
    ];

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        boxShadow: AppColors.cardShadow,
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Row(
                children: [
                  Icon(
                    Icons.groups_rounded,
                    color: AppColors.primaryDark,
                    size: 22,
                  ),
                  SizedBox(width: 8),
                  Text(
                    'Rotasi 8 Regu Hari Ini',
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w900,
                      color: AppColors.textPrimary,
                    ),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: AppColors.surfaceSubtle,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Text(
                  'Siklus 8 Hari',
                  style: TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textSecondary,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: rosterData.length,
            separatorBuilder: (context, index) =>
                const Divider(height: 12, color: AppColors.borderLight),
            itemBuilder: (context, idx) {
              final item = rosterData[idx];
              final isMyRegu = idx == 0; // Regu 1

              return Container(
                padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 8),
                decoration: BoxDecoration(
                  color: isMyRegu
                      ? AppColors.primaryYellow.withValues(alpha: 0.12)
                      : Colors.transparent,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 28,
                      height: 28,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: isMyRegu
                            ? AppColors.primaryYellow
                            : AppColors.surfaceSubtle,
                        shape: BoxShape.circle,
                      ),
                      child: Text(
                        '${idx + 1}',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w900,
                          color: isMyRegu
                              ? AppColors.primaryDark
                              : AppColors.textSecondary,
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Text(
                                item['regu'] as String,
                                style: TextStyle(
                                  fontSize: 13,
                                  fontWeight: isMyRegu
                                      ? FontWeight.w900
                                      : FontWeight.w700,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                              if (isMyRegu) ...[
                                const SizedBox(width: 6),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 6,
                                    vertical: 1,
                                  ),
                                  decoration: BoxDecoration(
                                    color: AppColors.primaryYellow,
                                    borderRadius: BorderRadius.circular(6),
                                  ),
                                  child: const Text(
                                    'REGU ANDA',
                                    style: TextStyle(
                                      fontSize: 8,
                                      fontWeight: FontWeight.w900,
                                      color: AppColors.primaryDark,
                                    ),
                                  ),
                                ),
                              ],
                            ],
                          ),
                          Text(
                            '${item['pos']} • ${item['shift']}',
                            style: const TextStyle(
                              fontSize: 11,
                              color: AppColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 3,
                      ),
                      decoration: BoxDecoration(
                        color: (item['color'] as Color).withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        item['status'] as String,
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w800,
                          color: item['color'] as Color,
                        ),
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  // Widget 4: Rekan Se-Regu
  Widget _buildTeamPartnersSection(
    BuildContext context,
    List<TeamMember> partners,
  ) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'REKAN SE-REGU (PIKET BERSAMA)',
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w800,
            color: AppColors.textMuted,
            letterSpacing: 0.5,
          ),
        ),
        const SizedBox(height: 10),
        ListView.separated(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: partners.length,
          separatorBuilder: (context, index) => const SizedBox(height: 10),
          itemBuilder: (context, index) {
            final partner = partners[index];

            return Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(18),
                boxShadow: AppColors.cardShadow,
                border: Border.all(
                  color: partner.isMe
                      ? AppColors.primaryYellow
                      : AppColors.border,
                  width: partner.isMe ? 1.5 : 1,
                ),
              ),
              child: Row(
                children: [
                  // Avatar Circle
                  Container(
                    width: 42,
                    height: 42,
                    decoration: BoxDecoration(
                      color: partner.isDanru
                          ? AppColors.primaryDark
                          : AppColors.surfaceSubtle,
                      shape: BoxShape.circle,
                    ),
                    alignment: Alignment.center,
                    child: Text(
                      partner.name
                          .split(' ')
                          .map((n) => n.isNotEmpty ? n[0] : '')
                          .take(2)
                          .join(),
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w900,
                        color: partner.isDanru
                            ? AppColors.primaryYellow
                            : AppColors.textPrimary,
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  // Name & Info
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Flexible(
                              child: Text(
                                partner.name,
                                style: const TextStyle(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w800,
                                  color: AppColors.textPrimary,
                                ),
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                            if (partner.isMe) ...[
                              const SizedBox(width: 6),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 5,
                                  vertical: 1,
                                ),
                                decoration: BoxDecoration(
                                  color: AppColors.surfaceSubtle,
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: const Text(
                                  'SAYA',
                                  style: TextStyle(
                                    fontSize: 8,
                                    fontWeight: FontWeight.w900,
                                    color: AppColors.textPrimary,
                                  ),
                                ),
                              ),
                            ],
                          ],
                        ),
                        const SizedBox(height: 2),
                        Text(
                          partner.position,
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: partner.isDanru
                                ? FontWeight.w700
                                : FontWeight.w500,
                            color: partner.isDanru
                                ? Colors.amber.shade900
                                : AppColors.textSecondary,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          'NIP: ${partner.nip}',
                          style: const TextStyle(
                            fontSize: 10,
                            fontFamily: 'monospace',
                            color: AppColors.textMuted,
                          ),
                        ),
                      ],
                    ),
                  ),
                  // Action Call Button
                  IconButton(
                    onPressed: () {
                      HapticFeedback.lightImpact();
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          content: Text(
                            'Menghubungi ${partner.name} (${partner.phone})...',
                          ),
                          backgroundColor: AppColors.primaryDark,
                          duration: const Duration(seconds: 2),
                        ),
                      );
                    },
                    icon: Container(
                      width: 34,
                      height: 34,
                      decoration: BoxDecoration(
                        color: AppColors.successBg,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: const Icon(
                        Icons.phone_in_talk_rounded,
                        color: AppColors.success,
                        size: 18,
                      ),
                    ),
                    tooltip: 'Hubungi Rekan',
                  ),
                ],
              ),
            );
          },
        ),
      ],
    );
  }

  Widget _buildNoShiftCard() {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        boxShadow: AppColors.cardShadow,
      ),
      child: const Center(
        child: Column(
          children: [
            Icon(
              Icons.event_busy_rounded,
              color: AppColors.textMuted,
              size: 40,
            ),
            SizedBox(height: 8),
            Text(
              'Tidak Ada Shift Penugasan',
              style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800),
            ),
            SizedBox(height: 4),
            Text(
              'Status Regu Anda pada tanggal ini adalah Lepas Piket / Libur.',
              style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}
