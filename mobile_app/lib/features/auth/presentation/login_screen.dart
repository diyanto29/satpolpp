import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../providers/auth_provider.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] PORTAL LOGIN PERSONIL & OPERASIONAL SATPOL PP
// ============================================================================
// Menyelaraskan desain dengan Web Admin:
// - Identitas Lambang Perisai Emas Satpol PP Indramayu
// - Integrasi Google SSO (Single Sign-On)
// - Input NIP Dinas Personil Lapangan
// - Tombol Akses Demo Instan (Pengujian Skripsi & Sidang)
class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final TextEditingController _nipController = TextEditingController();

  final List<Map<String, String>> _quickOfficers = [
    {
      'name': 'Bripka Hendra (Danru Regu 1)',
      'nip': '199001012015011001',
      'post': 'Pos Pendopo',
    },
    {
      'name': 'Bripka Dedi (Danru Regu 2)',
      'nip': '199105052015021005',
      'post': 'Pos Mako',
    },
    {
      'name': 'Briptu Agus Santoso',
      'nip': '199202022016021002',
      'post': 'Anggota Regu 1',
    },
  ];

  @override
  void dispose() {
    _nipController.dispose();
    super.dispose();
  }

  void _handleNipLogin() async {
    final nip = _nipController.text.trim();
    if (nip.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          backgroundColor: AppColors.warning,
          content: Text('Silakan masukkan Nomor Induk Pegawai (NIP) dinas Anda.'),
        ),
      );
      return;
    }

    HapticFeedback.lightImpact();
    final success = await ref.read(authProvider.notifier).loginWithNip(nip);
    if (success && mounted) {
      HapticFeedback.mediumImpact();
      context.go('/home');
    }
  }

  void _handleGoogleLogin() async {
    HapticFeedback.lightImpact();
    final success = await ref.read(authProvider.notifier).loginWithGoogle();
    if (success && mounted) {
      context.go('/home');
    }
  }

  void _handleDemoMasterAdmin() async {
    HapticFeedback.heavyImpact();
    final success = await ref.read(authProvider.notifier).loginAsMasterAdmin();
    if (success && mounted) {
      context.go('/home');
    }
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // 1. Identitas Lambang Perisai Satpol PP
                Center(
                  child: Container(
                    width: 76,
                    height: 76,
                    decoration: BoxDecoration(
                      color: AppColors.primaryDark,
                      borderRadius: BorderRadius.circular(24),
                      border: Border.all(
                        color: AppColors.primaryYellow.withOpacity(0.5),
                        width: 2,
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: AppColors.primaryDark.withOpacity(0.18),
                          blurRadius: 20,
                          offset: const Offset(0, 8),
                        ),
                      ],
                    ),
                    child: const Center(
                      child: Icon(
                        Icons.shield_rounded,
                        size: 42,
                        color: AppColors.primaryYellow,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 18),

                // Judul & Header Instansi
                const Text(
                  'Sistem Pemantauan Satpol PP',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w900,
                    letterSpacing: -0.5,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Pemerintah Kabupaten Indramayu • Markas Komando',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textSecondary,
                  ),
                ),
                const SizedBox(height: 8),

                // Badge Akses
                Center(
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
                    decoration: BoxDecoration(
                      color: AppColors.primaryYellow,
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: const Text(
                      'PORTAL PERSONIL & OPERASIONAL',
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w900,
                        letterSpacing: 0.8,
                        color: AppColors.primaryDark,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 28),

                // 2. Kartu Utama Login (Shipora Style)
                Container(
                  padding: const EdgeInsets.all(22),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(24),
                    border: Border.all(color: AppColors.border),
                    boxShadow: AppColors.cardShadow,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      // Kotak Pengumuman Akun Master
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFFFBEB),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: const Color(0xFFFEF3C7)),
                        ),
                        child: const Row(
                          children: [
                            Icon(Icons.key_rounded, size: 20, color: Color(0xFFD97706)),
                            SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'AKUN MASTER ADMINISTRATOR:',
                                    style: TextStyle(
                                      fontSize: 10,
                                      fontWeight: FontWeight.w800,
                                      letterSpacing: 0.6,
                                      color: Color(0xFF92400E),
                                    ),
                                  ),
                                  Text(
                                    'satpolpp883@gmail.com',
                                    style: TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.w800,
                                      fontFamily: 'monospace',
                                      color: AppColors.textPrimary,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),

                      // Tombol Google SSO (Resmi 4-Color style)
                      OutlinedButton(
                        onPressed: authState.isLoading ? null : _handleGoogleLogin,
                        style: OutlinedButton.styleFrom(
                          backgroundColor: Colors.white,
                          side: const BorderSide(color: AppColors.border, width: 1.5),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16),
                          ),
                          minimumSize: const Size.fromHeight(50),
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            // Google Icon Simple
                            Container(
                              width: 22,
                              height: 22,
                              decoration: const BoxDecoration(
                                shape: BoxShape.circle,
                                color: Color(0xFF4285F4),
                              ),
                              child: const Center(
                                child: Text(
                                  'G',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 13,
                                    fontWeight: FontWeight.w900,
                                  ),
                                ),
                              ),
                            ),
                            const SizedBox(width: 10),
                            const Text(
                              'Masuk dengan Akun Google',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w800,
                                color: AppColors.textPrimary,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),

                      // Pembatas Garis
                      const Row(
                        children: [
                          Expanded(child: Divider(color: AppColors.border)),
                          Padding(
                            padding: EdgeInsets.symmetric(horizontal: 10),
                            child: Text(
                              'atau gunakan NIP dinas',
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                                color: AppColors.textMuted,
                              ),
                            ),
                          ),
                          Expanded(child: Divider(color: AppColors.border)),
                        ],
                      ),
                      const SizedBox(height: 18),

                      // Input NIP Personil
                      TextField(
                        controller: _nipController,
                        keyboardType: TextInputType.number,
                        style: const TextStyle(fontWeight: FontWeight.w700),
                        decoration: InputDecoration(
                          labelText: 'NIP Personil',
                          hintText: 'Contoh: 199001012015011001',
                          prefixIcon: const Icon(Icons.badge_outlined, color: AppColors.textSecondary),
                          suffixIcon: _nipController.text.isNotEmpty
                              ? IconButton(
                                  icon: const Icon(Icons.clear, size: 18),
                                  onPressed: () => setState(() => _nipController.clear()),
                                )
                              : null,
                        ),
                        onChanged: (val) => setState(() {}),
                      ),

                      // Pesan Error jika Ada
                      if (authState.errorMessage != null) ...[
                        const SizedBox(height: 12),
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AppColors.dangerBg,
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(color: AppColors.danger.withOpacity(0.3)),
                          ),
                          child: Row(
                            children: [
                              const Icon(Icons.error_outline, size: 18, color: AppColors.danger),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  authState.errorMessage!,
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
                      ],

                      const SizedBox(height: 18),

                      // Tombol Masuk Dinas (Signature Yellow Pill CTA)
                      ElevatedButton(
                        onPressed: authState.isLoading ? null : _handleNipLogin,
                        child: authState.isLoading
                            ? const SizedBox(
                                height: 22,
                                width: 22,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2.5,
                                  valueColor: AlwaysStoppedAnimation<Color>(AppColors.primaryDark),
                                ),
                              )
                            : const Text('Masuk Dinas Lapangan'),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 24),

                // 3. Akses Demo Instan (Khusus Pengujian Skripsi & Sidang)
                Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFEF3C7).withOpacity(0.4),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: const Color(0xFFFDE68A)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Row(
                        children: [
                          Icon(Icons.auto_awesome, size: 16, color: Color(0xFFD97706)),
                          SizedBox(width: 6),
                          Text(
                            'AKSES CEPAT UJI COBA (DEMO SKRIPSI)',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w800,
                              color: Color(0xFF92400E),
                              letterSpacing: 0.5,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'Pilih akun contoh di bawah untuk langsung mencoba alur presensi geofencing & kamera geotag tanpa mengetik NIP:',
                        style: TextStyle(
                          fontSize: 11,
                          color: Color(0xFF78350F),
                          height: 1.3,
                        ),
                      ),
                      const SizedBox(height: 14),

                      // Tombol Master Admin
                      ElevatedButton.icon(
                        onPressed: _handleDemoMasterAdmin,
                        icon: const Icon(Icons.admin_panel_settings_rounded, size: 18),
                        label: const Text('Masuk sebagai Master Admin (satpolpp883)'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.primaryDark,
                          foregroundColor: AppColors.primaryYellow,
                          minimumSize: const Size.fromHeight(44),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(14),
                          ),
                        ),
                      ),
                      const SizedBox(height: 10),

                      // Chips Personil Lapangan
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: _quickOfficers.map((item) {
                          return ActionChip(
                            backgroundColor: Colors.white,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12),
                              side: const BorderSide(color: AppColors.border),
                            ),
                            label: Text(
                              item['name']!,
                              style: const TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                                color: AppColors.textPrimary,
                              ),
                            ),
                            onPressed: () {
                              _nipController.text = item['nip']!;
                              _handleNipLogin();
                            },
                          );
                        }).toList(),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 24),
                const Text(
                  'Sistem Informasi Pemantauan Penjagaan dan Patroli © 2026 Satpol PP Indramayu',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 11,
                    color: AppColors.textMuted,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
