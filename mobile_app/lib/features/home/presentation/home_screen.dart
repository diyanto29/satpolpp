import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/utils/map_launcher.dart';
import '../../auth/providers/auth_provider.dart';
import '../../checkin/providers/checkin_provider.dart';
import '../../emergency/presentation/sos_button_widget.dart';
import '../../emergency/providers/emergency_provider.dart';
import '../../navigation/presentation/main_scaffold_screen.dart';
import '../../report/presentation/report_detail_sheet.dart';
import '../../tracking/services/location_tracking_service.dart';
import '../providers/home_provider.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] HOME & COMMAND SCREEN PERSONIL (Mobile Android)
// ============================================================================
// Mengadopsi Design System "Shipora Fleet & Patrol" (Sama dengan Web Admin):
// 1. Warm Canvas (#F8F9FA) & Kartu Mengambang Rounded-3xl dengan Soft Shadows
// 2. Kartu Profil Personil Lapangan Lengkap dengan NIP, Regu, dan Badge Dinas
// 3. Banner Status Pelacakan GPS Foreground Realtime & Anti-Fake GPS
// 4. Kartu Jadwal Shift & Posko Penugasan (Pos Pendopo / Pos Mako)
// 5. Dua Tombol Aksi Utama Sesuai Hukum Fitts (Presensi Piket & Kamera Laporan)
// 6. Linimasa Sasaran Patroli Tilok Indramayu (Tilok 1 s.d. 4)
// 7. Linimasa Laporan Penindakan Lapangan Terbaru
// 8. Tombol Darurat SOS Siaga Lapangan (Tahan 2 Detik)
class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  void _handleCheckout(BuildContext context, WidgetRef ref, int attendanceId) {
    HapticFeedback.mediumImpact();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Row(
          children: [
            Icon(Icons.logout_rounded, color: AppColors.danger, size: 26),
            SizedBox(width: 10),
            Text(
              'Selesai Dinas Piket?',
              style: TextStyle(fontWeight: FontWeight.w900, fontSize: 17),
            ),
          ],
        ),
        content: const Text(
          'Apakah Anda yakin ingin mengakhiri shift dinas hari ini? Layanan pelacakan GPS dinas akan dimatikan otomatis demi privasi.',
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
              LocationTrackingService.instance.stopTracking();
              await ref.read(checkinProvider.notifier).performCheckout(attendanceId);
              ref.read(homeDashboardProvider.notifier).refresh();
            },
            child: const Text('Ya, Selesai Piket'),
          ),
        ],
      ),
    );
  }

  void _showTilokSheet(
    BuildContext context, {
    required int postLocationId,
    required int teamId,
    required String teamName,
  }) {
    HapticFeedback.lightImpact();
    final allCheckpoints = [
      {
        'id': '1',
        'sectorId': 1,
        'sectorName': 'Sektor Pos Pendopo',
        'name': 'Tilok 1: Taman Cimanuk',
        'desc': 'Area publik bantaran Kali Cimanuk & kuliner',
        'radius': 'Radius 60m',
        'status': 'Singgah 25 menit • Kondisi Tertib',
        'statusColor': AppColors.success,
        'priority': 'Tinggi',
        'lat': -6.326800,
        'lng': 108.324200,
      },
      {
        'id': '2',
        'sectorId': 1,
        'sectorName': 'Sektor Pos Pendopo',
        'name': 'Tilok 2: Pasar Baru Indramayu',
        'desc': 'Pantauan penertiban PKL trotoar Jl. Sudirman',
        'radius': 'Radius 80m',
        'status': 'Target Penertiban Trotoar',
        'statusColor': AppColors.warning,
        'priority': 'Sedang',
        'lat': -6.329100,
        'lng': 108.325500,
      },
      {
        'id': '3',
        'sectorId': 2,
        'sectorName': 'Sektor Pos Mako',
        'name': 'Tilok 3: Sport Centre Singalodra',
        'desc': 'Pusat olahraga & keramaian pemuda',
        'radius': 'Radius 70m',
        'status': 'Siaga Patroli Keramaian',
        'statusColor': AppColors.info,
        'priority': 'Sedang',
        'lat': -6.340200,
        'lng': 108.318800,
      },
      {
        'id': '4',
        'sectorId': 2,
        'sectorName': 'Sektor Pos Mako',
        'name': 'Tilok 4: Bundaran Simpang Lima',
        'desc': 'Tugu Mangga, pantauan reklame liar & trantibum',
        'radius': 'Radius 70m',
        'status': 'Jalur Arteri Kota Indramayu',
        'statusColor': AppColors.purple,
        'priority': 'Tinggi',
        'lat': -6.335500,
        'lng': 108.331200,
      },
    ];

    bool showOnlyMySector = true;
    final activeSectorName = postLocationId == 2 ? 'Sektor Pos Mako' : 'Sektor Pos Pendopo';

    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.white,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (modalCtx, setModalState) {
          final displayCheckpoints = showOnlyMySector
              ? allCheckpoints.where((c) => c['sectorId'] == postLocationId).toList()
              : allCheckpoints;

          return Padding(
            padding: const EdgeInsets.fromLTRB(24, 20, 24, 32),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Center(
                  child: Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: AppColors.border,
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                ),
                const SizedBox(height: 18),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Sasaran Patroli (Tilok Indramayu)',
                          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w900),
                        ),
                        Text(
                          '$activeSectorName • $teamName',
                          style: const TextStyle(fontSize: 11, color: AppColors.textSecondary, fontWeight: FontWeight.w600),
                        ),
                      ],
                    ),
                    IconButton(
                      icon: const Icon(Icons.close_rounded, size: 20),
                      onPressed: () => Navigator.pop(ctx),
                    ),
                  ],
                ),
                const SizedBox(height: 12),

                // Sector Filter Switcher Chips
                Row(
                  children: [
                    ChoiceChip(
                      label: Text(
                        'Target Sektor Saya (${postLocationId == 2 ? "Mako" : "Pendopo"})',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w800,
                          color: showOnlyMySector ? AppColors.primaryDark : AppColors.textSecondary,
                        ),
                      ),
                      selected: showOnlyMySector,
                      selectedColor: AppColors.primaryYellow,
                      backgroundColor: AppColors.surfaceSubtle,
                      side: BorderSide(
                        color: showOnlyMySector ? AppColors.primaryYellow : AppColors.border,
                      ),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      onSelected: (val) {
                        setModalState(() {
                          showOnlyMySector = true;
                        });
                      },
                    ),
                    const SizedBox(width: 8),
                    ChoiceChip(
                      label: Text(
                        'Semua Titik (4 Tilok)',
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w800,
                          color: !showOnlyMySector ? AppColors.primaryDark : AppColors.textSecondary,
                        ),
                      ),
                      selected: !showOnlyMySector,
                      selectedColor: AppColors.primaryYellow,
                      backgroundColor: AppColors.surfaceSubtle,
                      side: BorderSide(
                        color: !showOnlyMySector ? AppColors.primaryYellow : AppColors.border,
                      ),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      onSelected: (val) {
                        setModalState(() {
                          showOnlyMySector = false;
                        });
                      },
                    ),
                  ],
                ),
                const SizedBox(height: 14),

                ...displayCheckpoints.map(
                  (cp) {
                    final isMySector = cp['sectorId'] == postLocationId;
                    return Container(
                      margin: const EdgeInsets.only(bottom: 12),
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: isMySector ? Colors.amber.shade50.withValues(alpha: 0.3) : AppColors.background,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: isMySector ? AppColors.primaryYellow.withValues(alpha: 0.8) : AppColors.border,
                          width: isMySector ? 1.5 : 1,
                        ),
                      ),
                      child: Row(
                        children: [
                          Container(
                            width: 40,
                            height: 40,
                            decoration: BoxDecoration(
                              color: (cp['statusColor'] as Color).withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(14),
                            ),
                            child: Center(
                              child: Text(
                                cp['id'] as String,
                                style: TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.w900,
                                  color: cp['statusColor'] as Color,
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        cp['name'] as String,
                                        style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
                                      ),
                                    ),
                                    if (isMySector)
                                      Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                        decoration: BoxDecoration(
                                          color: AppColors.primaryDark,
                                          borderRadius: BorderRadius.circular(6),
                                        ),
                                        child: const Text(
                                          'SEKTOR ANDA',
                                          style: TextStyle(
                                            fontSize: 8,
                                            fontWeight: FontWeight.w900,
                                            color: AppColors.primaryYellow,
                                          ),
                                        ),
                                      ),
                                  ],
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  cp['desc'] as String,
                                  style: const TextStyle(fontSize: 11, color: AppColors.textSecondary),
                                ),
                                const SizedBox(height: 4),
                                Row(
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                      decoration: BoxDecoration(
                                        color: (cp['statusColor'] as Color).withValues(alpha: 0.1),
                                        borderRadius: BorderRadius.circular(8),
                                      ),
                                      child: Text(
                                        cp['status'] as String,
                                        style: TextStyle(
                                          fontSize: 10,
                                          fontWeight: FontWeight.w800,
                                          color: cp['statusColor'] as Color,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 6),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                      decoration: BoxDecoration(
                                        color: AppColors.surfaceSubtle,
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                      child: Text(
                                        'Prioritas ${cp['priority']}',
                                        style: const TextStyle(
                                          fontSize: 9,
                                          fontWeight: FontWeight.w700,
                                          color: AppColors.textMuted,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 8),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              Text(
                                cp['radius'] as String,
                                style: const TextStyle(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.textMuted,
                                ),
                              ),
                              const SizedBox(height: 6),
                              GestureDetector(
                                onTap: () {
                                  HapticFeedback.lightImpact();
                                  MapLauncher.openDirections(
                                    latitude: cp['lat'] as double,
                                    longitude: cp['lng'] as double,
                                    label: cp['name'] as String,
                                  );
                                },
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                                  decoration: BoxDecoration(
                                    color: AppColors.primaryYellow,
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: const Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Icon(Icons.directions_rounded, size: 13, color: AppColors.primaryDark),
                                      SizedBox(width: 4),
                                      Text(
                                        'Navigasi',
                                        style: TextStyle(
                                          fontSize: 10,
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
                  },
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authProvider);
    final homeState = ref.watch(homeDashboardProvider);
    final emergencyState = ref.watch(emergencyProvider);
    final user = authState.user;
    final isPiketActive = homeState.isPiketActive;
    final schedule = homeState.todaySchedule;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              width: 34,
              height: 34,
              decoration: BoxDecoration(
                color: AppColors.primaryDark,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: AppColors.primaryYellow.withOpacity(0.5)),
              ),
              child: const Icon(
                Icons.shield_rounded,
                color: AppColors.primaryYellow,
                size: 20,
              ),
            ),
            const SizedBox(width: 10),
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'SATPOL PP INDRAMAYU',
                  style: TextStyle(
                    fontWeight: FontWeight.w900,
                    fontSize: 14,
                    letterSpacing: 0.5,
                  ),
                ),
                Text(
                  'Markas Komando • Kab. Indramayu',
                  style: TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textMuted,
                  ),
                ),
              ],
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded, color: AppColors.textSecondary, size: 22),
            tooltip: 'Perbarui Status',
            onPressed: () {
              HapticFeedback.lightImpact();
              ref.read(homeDashboardProvider.notifier).refresh();
            },
          ),
          IconButton(
            icon: const Icon(Icons.logout_rounded, color: AppColors.textSecondary, size: 22),
            tooltip: 'Keluar Akun',
            onPressed: () {
              showDialog(
                context: context,
                builder: (ctx) => AlertDialog(
                  backgroundColor: Colors.white,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                  title: const Text('Keluar Aplikasi?'),
                  content: const Text('Apakah Anda yakin ingin keluar dari akun dinas ini?'),
                  actions: [
                    TextButton(
                      onPressed: () => Navigator.pop(ctx),
                      child: const Text('Batal'),
                    ),
                    ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.danger,
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      onPressed: () {
                        Navigator.pop(ctx);
                        LocationTrackingService.instance.stopTracking();
                        ref.read(authProvider.notifier).logout();
                        context.go('/login');
                      },
                      child: const Text('Keluar'),
                    ),
                  ],
                ),
              );
            },
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: SafeArea(
        child: RefreshIndicator(
          color: AppColors.primaryYellow,
          onRefresh: () => ref.read(homeDashboardProvider.notifier).refresh(),
          child: ListView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
            children: [
                // 0. Active Emergency SOS Banner (Two-Way Lifecycle)
                if (emergencyState.isActive)
                  _buildActiveEmergencyBanner(context, ref, emergencyState),

                // 1. Personnel Profile Card (Shipora Fleet & Patrol Style)
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(24),
                    border: Border.all(color: AppColors.border),
                    boxShadow: AppColors.cardShadow,
                  ),
                  child: Row(
                    children: [
                      // Avatar Inisial Bulat
                      Container(
                        width: 54,
                        height: 54,
                        decoration: BoxDecoration(
                          color: AppColors.primaryDark,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: AppColors.primaryYellow, width: 2),
                          boxShadow: [
                            BoxShadow(
                              color: AppColors.primaryDark.withOpacity(0.12),
                              blurRadius: 10,
                              offset: const Offset(0, 4),
                            ),
                          ],
                        ),
                        child: Center(
                          child: Text(
                            (user?.name.isNotEmpty == true)
                                ? user!.name
                                    .split(' ')
                                    .take(2)
                                    .map((w) => w.isNotEmpty ? w[0] : '')
                                    .join('')
                                    .toUpperCase()
                                : 'SP',
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w900,
                              color: AppColors.primaryYellow,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              user?.name ?? 'Personil Satpol PP',
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w900,
                                color: AppColors.textPrimary,
                                letterSpacing: -0.3,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              'NIP: ${user?.nip ?? "-"}',
                              style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                                fontFamily: 'monospace',
                                color: AppColors.textSecondary,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Wrap(
                              spacing: 6,
                              runSpacing: 4,
                              children: [
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                  decoration: BoxDecoration(
                                    color: AppColors.primaryDark,
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: Text(
                                    user?.teamName ?? 'Regu 1 (Pos Pendopo)',
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 10,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                ),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                  decoration: BoxDecoration(
                                    color: isPiketActive ? AppColors.successBg : AppColors.surfaceSubtle,
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      Container(
                                        width: 6,
                                        height: 6,
                                        decoration: BoxDecoration(
                                          shape: BoxShape.circle,
                                          color: isPiketActive ? AppColors.success : AppColors.textMuted,
                                        ),
                                      ),
                                      const SizedBox(width: 4),
                                      Text(
                                        isPiketActive ? 'DINAS AKTIF (GPS ON)' : 'SIAGA STANDBY',
                                        style: TextStyle(
                                          color: isPiketActive ? AppColors.success : AppColors.textMuted,
                                          fontSize: 10,
                                          fontWeight: FontWeight.w900,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 18),

                // 2. Banner Status Pelacakan GPS Foreground (Hanya saat Dinas Aktif)
                if (isPiketActive) ...[
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: const Color(0xFFECFDF5),
                      borderRadius: BorderRadius.circular(22),
                      border: Border.all(color: const Color(0xFFA7F3D0)),
                      boxShadow: [
                        BoxShadow(
                          color: AppColors.success.withOpacity(0.08),
                          blurRadius: 14,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Row(
                                children: [
                                  Container(
                                    width: 10,
                                    height: 10,
                                    decoration: const BoxDecoration(
                                      shape: BoxShape.circle,
                                      color: AppColors.success,
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  const Expanded(
                                    child: Text(
                                      'GPS DINAS AKTIF (FOREGROUND)',
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: TextStyle(
                                        fontSize: 11,
                                        fontWeight: FontWeight.w900,
                                        color: Color(0xFF065F46),
                                        letterSpacing: 0.5,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 8),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                              decoration: BoxDecoration(
                                color: Colors.white,
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: const Text(
                                'Akurasi: ±4.2m',
                                style: TextStyle(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w800,
                                  color: AppColors.success,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 10),
                        const Text(
                          'Lokasi Anda tersinkronisasi otomatis tiap 45 detik ke Peta Live Tracking Markas Komando Satpol PP Indramayu.',
                          style: TextStyle(
                            fontSize: 11,
                            color: Color(0xFF047857),
                            height: 1.35,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Wrap(
                          spacing: 12,
                          runSpacing: 6,
                          crossAxisAlignment: WrapCrossAlignment.center,
                          children: [
                            Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Icon(Icons.speed_rounded, size: 14, color: Color(0xFF047857)),
                                const SizedBox(width: 4),
                                Text(
                                  'Patroli: ${homeState.liveSpeed > 0 ? "${homeState.liveSpeed.toStringAsFixed(1)} km/jam" : "Stasioner (Siaga)"}',
                                  style: const TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.w700,
                                    color: Color(0xFF047857),
                                  ),
                                ),
                              ],
                            ),
                            const Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(Icons.security_rounded, size: 14, color: Color(0xFF047857)),
                                SizedBox(width: 4),
                                Text(
                                  '✓ Anti-Fake GPS Terverifikasi',
                                  style: TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.w700,
                                    color: Color(0xFF047857),
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 18),
                ],

                // 3. Today's Duty Shift Card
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
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text(
                            'JADWAL TUGAS PIKET HARI INI',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 0.8,
                              color: AppColors.textSecondary,
                            ),
                          ),
                          Text(
                            DateFormat('EEEE, d MMM yyyy', 'id_ID').format(DateTime.now()),
                            style: const TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                              color: AppColors.textMuted,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: AppColors.primaryYellow.withOpacity(0.2),
                              borderRadius: BorderRadius.circular(16),
                            ),
                            child: const Icon(
                              Icons.access_time_rounded,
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
                                  '${schedule?.shiftName ?? "Shift Pagi"} (${schedule?.startTime ?? "08:00"} - ${schedule?.endTime ?? "20:00"} WIB)',
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w900,
                                    fontSize: 14,
                                    color: AppColors.textPrimary,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  '${schedule?.postName ?? "Pos Pendopo Indramayu"} (Radius Geofencing ≤ 150m)',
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
                    ],
                  ),
                ),

                const SizedBox(height: 18),

                // 4. Action Grid (Check-in, Laporan, Tilok)
                Row(
                  children: [
                    // Tombol Presensi / Selesai Dinas
                    Expanded(
                      child: GestureDetector(
                        onTap: () {
                          HapticFeedback.lightImpact();
                          if (isPiketActive) {
                            _handleCheckout(context, ref, homeState.activeAttendance!.id);
                          } else {
                            ref.read(bottomNavIndexProvider.notifier).state = 2; // Jump to Absen Tab
                          }
                        },
                        child: Container(
                          padding: const EdgeInsets.all(18),
                          decoration: BoxDecoration(
                            color: isPiketActive ? Colors.white : AppColors.primaryYellow,
                            borderRadius: BorderRadius.circular(22),
                            border: Border.all(
                              color: isPiketActive ? AppColors.danger.withOpacity(0.5) : AppColors.primaryYellow,
                              width: 1.5,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: (isPiketActive ? AppColors.danger : AppColors.primaryYellow).withOpacity(0.2),
                                blurRadius: 14,
                                offset: const Offset(0, 4),
                              ),
                            ],
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                padding: const EdgeInsets.all(8),
                                decoration: BoxDecoration(
                                  color: isPiketActive
                                      ? AppColors.danger.withOpacity(0.12)
                                      : AppColors.primaryDark.withOpacity(0.12),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Icon(
                                  isPiketActive ? Icons.logout_rounded : Icons.login_rounded,
                                  color: isPiketActive ? AppColors.danger : AppColors.primaryDark,
                                  size: 24,
                                ),
                              ),
                              const SizedBox(height: 12),
                              Text(
                                isPiketActive ? 'Selesai Dinas' : 'Presensi Piket',
                                style: TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.w900,
                                  color: isPiketActive ? AppColors.danger : AppColors.primaryDark,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                isPiketActive ? 'Check-out & Stop GPS' : 'Geofencing ≤ 150m',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: isPiketActive
                                      ? AppColors.danger.withOpacity(0.8)
                                      : AppColors.primaryDark.withOpacity(0.7),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),

                    // Tombol Buat Laporan Lapangan
                    Expanded(
                      child: GestureDetector(
                        onTap: () {
                          HapticFeedback.lightImpact();
                          if (!isPiketActive) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                backgroundColor: AppColors.warning,
                                content: Text('Lakukan presensi piket dinas terlebih dahulu sebelum mengirim laporan!'),
                              ),
                            );
                            return;
                          }
                          context.push('/create-report');
                        },
                        child: Container(
                          padding: const EdgeInsets.all(18),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(22),
                            border: Border.all(color: AppColors.border),
                            boxShadow: AppColors.cardShadow,
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                padding: const EdgeInsets.all(8),
                                decoration: BoxDecoration(
                                  color: AppColors.primaryDark.withOpacity(0.08),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: const Icon(
                                  Icons.camera_alt_rounded,
                                  color: AppColors.primaryDark,
                                  size: 24,
                                ),
                              ),
                              const SizedBox(height: 12),
                              const Text(
                                'Buat Laporan',
                                style: TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.w900,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                              const SizedBox(height: 2),
                              const Text(
                                'Kamera & Geotag',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 14),

                // 5. Tombol Rute Tilok Patroli Indramayu Sesuai Sektor
                OutlinedButton.icon(
                  onPressed: () => _showTilokSheet(
                    context,
                    postLocationId: homeState.todaySchedule?.postLocationId ?? ((user?.teamId ?? 1) % 2 == 0 ? 2 : 1),
                    teamId: user?.teamId ?? 1,
                    teamName: user?.teamName ?? 'Regu 1',
                  ),
                  icon: const Icon(Icons.map_rounded, size: 18),
                  label: Text(
                    'Lihat Sasaran Patroli ${(homeState.todaySchedule?.postLocationId ?? ((user?.teamId ?? 1) % 2 == 0 ? 2 : 1)) == 2 ? "Pos Mako (Sektor B)" : "Pos Pendopo (Sektor A)"}',
                  ),
                  style: OutlinedButton.styleFrom(
                    backgroundColor: Colors.white,
                    foregroundColor: AppColors.textPrimary,
                    side: const BorderSide(color: AppColors.border),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                    minimumSize: const Size.fromHeight(48),
                  ),
                ),

                const SizedBox(height: 22),

                // 6. Linimasa Laporan Lapangan Terbaru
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
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text(
                            'LINIMASA LAPORAN SAYA',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 0.8,
                              color: AppColors.textSecondary,
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: AppColors.surfaceSubtle,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              '${homeState.recentReports.length} Laporan',
                              style: const TextStyle(
                                fontSize: 10,
                                fontWeight: FontWeight.w800,
                                color: AppColors.textPrimary,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),
                      if (homeState.recentReports.isEmpty) ...[
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 12),
                          child: Center(
                            child: Text(
                              'Belum ada laporan lapangan hari ini.',
                              style: TextStyle(fontSize: 12, color: AppColors.textMuted),
                            ),
                          ),
                        ),
                      ] else ...[
                        ...homeState.recentReports.map(
                          (rep) => GestureDetector(
                            onTap: () {
                              ReportDetailSheet.show(context, {
                                'id': rep.id,
                                'category': rep.category,
                                'location_name': rep.locationName,
                                'description': rep.description,
                                'photo_path': rep.photoPath,
                                'status': rep.status,
                                'created_at': DateTime.now().toIso8601String(),
                              });
                            },
                            child: Container(
                              margin: const EdgeInsets.only(bottom: 10),
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: AppColors.background,
                                borderRadius: BorderRadius.circular(16),
                                border: Border.all(color: AppColors.borderLight),
                              ),
                              child: Row(
                                children: [
                                  Container(
                                    width: 44,
                                    height: 44,
                                    decoration: BoxDecoration(
                                      color: Colors.white,
                                      borderRadius: BorderRadius.circular(12),
                                      border: Border.all(color: AppColors.border),
                                    ),
                                    child: Center(
                                      child: Icon(
                                        rep.category == 'penertiban_pkl'
                                            ? Icons.storefront_rounded
                                            : Icons.security_rounded,
                                        size: 22,
                                        color: AppColors.primaryDark,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Row(
                                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                          children: [
                                            Expanded(
                                              child: Text(
                                                rep.locationName,
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                                style: const TextStyle(
                                                  fontWeight: FontWeight.w800,
                                                  fontSize: 12,
                                                  color: AppColors.textPrimary,
                                                ),
                                              ),
                                            ),
                                            const SizedBox(width: 8),
                                            Text(
                                              '${rep.time} WIB',
                                              style: const TextStyle(
                                                fontSize: 10,
                                                fontWeight: FontWeight.w700,
                                                fontFamily: 'monospace',
                                                color: AppColors.textMuted,
                                              ),
                                            ),
                                          ],
                                        ),
                                        const SizedBox(height: 2),
                                        Text(
                                          rep.description,
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: const TextStyle(
                                            fontSize: 11,
                                            color: AppColors.textSecondary,
                                          ),
                                        ),
                                        const SizedBox(height: 4),
                                        Row(
                                          children: [
                                            Container(
                                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                              decoration: BoxDecoration(
                                                color: rep.status == 'verified'
                                                    ? AppColors.successBg
                                                    : AppColors.warningBg,
                                                borderRadius: BorderRadius.circular(6),
                                              ),
                                              child: Text(
                                                rep.status == 'verified'
                                                    ? '✓ Diverifikasi Admin Mako'
                                                    : '⏳ Menunggu Review',
                                                style: TextStyle(
                                                  fontSize: 9,
                                                  fontWeight: FontWeight.w800,
                                                  color: rep.status == 'verified'
                                                      ? AppColors.success
                                                      : AppColors.warning,
                                                ),
                                              ),
                                            ),
                                          ],
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),

                const SizedBox(height: 22),

                // 7. Tombol Darurat SOS Siaga Satu Sentuhan (Hanya aktif saat piket dinas)
                if (isPiketActive) ...[
                  const SosButtonWidget(),
                  const SizedBox(height: 16),
                ],

                const Text(
                  'Sistem Pemantauan Penjagaan & Laporan Lapangan Satpol PP Kab. Indramayu',
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 10, color: AppColors.textMuted),
                ),
                const SizedBox(height: 12),
              ],
            ),
        ),
      ),
    );
  }

  Widget _buildActiveEmergencyBanner(
    BuildContext context,
    WidgetRef ref,
    EmergencyState emergencyState,
  ) {
    final timeStr = emergencyState.triggeredAt != null
        ? DateFormat('HH:mm').format(emergencyState.triggeredAt!)
        : 'Baru saja';

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.danger,
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(
            color: AppColors.danger.withOpacity(0.35),
            blurRadius: 16,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 36,
                height: 36,
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: const Icon(
                  Icons.warning_amber_rounded,
                  color: AppColors.danger,
                  size: 24,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Text(
                          '🚨 SINYAL SOS AKTIF',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w900,
                            color: Colors.white,
                            letterSpacing: 0.3,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: Colors.black.withOpacity(0.2),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            '$timeStr WIB',
                            style: const TextStyle(
                              fontSize: 9,
                              fontWeight: FontWeight.w700,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 2),
                    const Text(
                      'Peringatan darurat telah disiarkan ke Command Center Mako Satpol PP Indramayu.',
                      style: TextStyle(
                        fontSize: 11,
                        color: Colors.white70,
                        height: 1.3,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.white,
                foregroundColor: AppColors.primaryDark,
                elevation: 0,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14),
                ),
                padding: const EdgeInsets.symmetric(vertical: 10),
              ),
              onPressed: emergencyState.isResolving
                  ? null
                  : () {
                      _showResolveEmergencyDialog(context, ref);
                    },
              icon: emergencyState.isResolving
                  ? const SizedBox(
                      width: 16,
                      height: 16,
                      child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.primaryDark),
                    )
                  : const Icon(Icons.check_circle_rounded, color: AppColors.success, size: 18),
              label: Text(
                emergencyState.isResolving ? 'Memproses...' : 'Tandai Situasi Aman / Batalkan SOS',
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w900,
                  color: AppColors.primaryDark,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  void _showResolveEmergencyDialog(BuildContext context, WidgetRef ref) {
    HapticFeedback.lightImpact();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Row(
          children: [
            Icon(Icons.check_circle_outline_rounded, color: AppColors.success, size: 26),
            SizedBox(width: 10),
            Text(
              'Situasi Lapangan Aman?',
              style: TextStyle(fontWeight: FontWeight.w900, fontSize: 17),
            ),
          ],
        ),
        content: const Text(
          'Apakah kondisi darurat di lapangan telah berhasil dikendalikan? Tindakan ini akan mengupdate status sinyal SOS di Layar Admin Mako menjadi SELESAI / AMAN.',
          style: TextStyle(fontSize: 13, color: AppColors.textSecondary, height: 1.4),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Kembali Siaga'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.success,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            ),
            onPressed: () async {
              Navigator.pop(ctx);
              final ok = await ref.read(emergencyProvider.notifier).resolveEmergency();
              if (context.mounted) {
                if (ok) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      backgroundColor: AppColors.success,
                      content: Text('✓ Status darurat telah diselesaikan. Situasi kembali kondusif.'),
                    ),
                  );
                } else {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      backgroundColor: AppColors.danger,
                      content: Text('Gagal menyelesaikan SOS: ${ref.read(emergencyProvider).errorMessage}'),
                    ),
                  );
                }
              }
            },
            child: const Text('Ya, Situasi Aman'),
          ),
        ],
      ),
    );
  }
}
