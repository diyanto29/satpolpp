import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/constants/app_colors.dart';
import '../../home/presentation/home_screen.dart';
import '../../home/providers/home_provider.dart';
import '../../profile/presentation/profile_screen.dart';
import '../../schedule/presentation/schedule_screen.dart';
import '../../timeline/presentation/timeline_screen.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] ROOT BOTTOM NAVIGATION SCAFFOLD (Mobile Android)
// ============================================================================
// Fokus Utama: Monitoring Patroli & Pelaporan Lapangan (4 Tab):
// 1. Tab 0: Home (Mulai/Selesai Patroli, Live GPS & Buat Laporan)
// 2. Tab 1: Jadwal (Roster 8 Regu & Target Tilok Harian)
// 3. Tab 2: Linimasa (Riwayat Patroli, Rute & Laporan Kegiatan Pribadi)
// 4. Tab 3: Profil (Identitas Personil, Statistik Patroli & Logout)

final bottomNavIndexProvider = StateProvider<int>((ref) => 0);

class MainScaffoldScreen extends ConsumerWidget {
  const MainScaffoldScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final currentIndex = ref.watch(bottomNavIndexProvider);
    final homeState = ref.watch(homeDashboardProvider);
    final isPatrolActive = homeState.isPiketActive;

    final screens = const [
      HomeScreen(),
      ScheduleScreen(),
      TimelineScreen(),
      ProfileScreen(),
    ];

    return Scaffold(
      backgroundColor: AppColors.background,
      body: IndexedStack(
        index: currentIndex,
        children: screens,
      ),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
          boxShadow: [
            BoxShadow(
              color: const Color(0x0F0F172A),
              blurRadius: 20,
              offset: const Offset(0, -4),
            ),
          ],
        ),
        child: SafeArea(
          top: false,
          child: Container(
            height: 68,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                _buildNavItem(
                  context,
                  ref,
                  index: 0,
                  label: 'Home',
                  icon: Icons.home_rounded,
                  iconOutlined: Icons.home_outlined,
                  isSelected: currentIndex == 0,
                ),
                _buildNavItem(
                  context,
                  ref,
                  index: 1,
                  label: 'Jadwal',
                  icon: Icons.calendar_month_rounded,
                  iconOutlined: Icons.calendar_month_outlined,
                  isSelected: currentIndex == 1,
                ),
                _buildNavItem(
                  context,
                  ref,
                  index: 2,
                  label: 'Linimasa',
                  icon: Icons.timeline_rounded,
                  iconOutlined: Icons.timeline_rounded,
                  isSelected: currentIndex == 2,
                  badge: isPatrolActive ? 'ON' : null,
                  badgeColor: AppColors.success,
                ),
                _buildNavItem(
                  context,
                  ref,
                  index: 3,
                  label: 'Profil',
                  icon: Icons.person_rounded,
                  iconOutlined: Icons.person_outline_rounded,
                  isSelected: currentIndex == 3,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildNavItem(
    BuildContext context,
    WidgetRef ref, {
    required int index,
    required String label,
    required IconData icon,
    required IconData iconOutlined,
    required bool isSelected,
    String? badge,
    Color? badgeColor,
  }) {
    return GestureDetector(
      onTap: () {
        HapticFeedback.selectionClick();
        ref.read(bottomNavIndexProvider.notifier).state = index;
      },
      behavior: HitTestBehavior.opaque,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: EdgeInsets.symmetric(
          horizontal: isSelected ? 16 : 12,
          vertical: 6,
        ),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primaryYellow : Colors.transparent,
          borderRadius: BorderRadius.circular(16),
        ),
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(
                  isSelected ? icon : iconOutlined,
                  size: 22,
                  color: isSelected ? AppColors.primaryDark : AppColors.textMuted,
                ),
                if (isSelected) ...[
                  const SizedBox(width: 8),
                  Text(
                    label,
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w900,
                      color: AppColors.primaryDark,
                      letterSpacing: -0.2,
                    ),
                  ),
                ],
              ],
            ),
            if (badge != null && !isSelected)
              Positioned(
                top: -4,
                right: -6,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                  decoration: BoxDecoration(
                    color: badgeColor ?? AppColors.success,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: Colors.white, width: 1.5),
                  ),
                  child: Text(
                    badge,
                    style: const TextStyle(
                      fontSize: 8,
                      fontWeight: FontWeight.w900,
                      color: Colors.white,
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

