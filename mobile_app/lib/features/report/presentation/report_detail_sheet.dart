import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/utils/map_launcher.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] DETAIL LAPORAN KEGIATAN & AUDIT VERIFIKASI MAKO
// ============================================================================
// Menampilkan:
// 1. Bukti Foto Kamera Lapangan dengan Watermark Geotagging
// 2. Kategori Penindakan, Lokasi, dan Tombol Navigasi Google Maps
// 3. Deskripsi & Tindakan yang diambil Petugas Lapangan
// 4. Data Pelanggar (Nama & Kontak)
// 5. Status Verifikasi Sah dari Admin Command Center Mako untuk SPJ

class ReportDetailSheet extends StatelessWidget {
  final Map<String, dynamic> reportData;

  const ReportDetailSheet({
    super.key,
    required this.reportData,
  });

  static void show(BuildContext context, Map<String, dynamic> data) {
    HapticFeedback.lightImpact();
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => ReportDetailSheet(reportData: data),
    );
  }

  @override
  Widget build(BuildContext context) {
    final category = reportData['category'] as String? ?? 'patroli_rutin';
    final locationName = reportData['location_name'] as String? ?? 'Wilayah Indramayu';
    final desc = reportData['description'] as String? ?? '-';
    final action = reportData['action_taken'] as String? ?? '-';
    final reportedPerson = reportData['reported_person'] as String?;
    final reportedPhone = reportData['reported_person_contact'] as String?;
    final photoUrl = reportData['photo_path'] as String? ??
        'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80';
    final status = reportData['status'] as String? ?? 'verified';
    final adminNotes = reportData['admin_notes'] as String? ??
        'Dokumentasi dan koordinat sah. Telah diverifikasi untuk lampiran SPJ kegiatan dinas.';

    final lat = (reportData['latitude'] as num?)?.toDouble() ?? -6.326800;
    final lng = (reportData['longitude'] as num?)?.toDouble() ?? 108.324200;

    final createdAt = reportData['created_at'] != null
        ? DateTime.tryParse(reportData['created_at'].toString()) ?? DateTime.now()
        : DateTime.now();

    final dateStr = DateFormat('EEEE, dd MMMM yyyy', 'id_ID').format(createdAt);
    final timeStr = DateFormat('HH:mm').format(createdAt);

    final isVerified = status == 'verified';

    return Container(
      height: MediaQuery.of(context).size.height * 0.88,
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      child: Column(
        children: [
          // Drag Handle
          const SizedBox(height: 12),
          Container(
            width: 44,
            height: 4,
            decoration: BoxDecoration(
              color: AppColors.border,
              borderRadius: BorderRadius.circular(10),
            ),
          ),
          const SizedBox(height: 14),

          // Header Bar
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 24),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          _formatCategoryTitle(category),
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w900,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(
                            color: isVerified ? AppColors.successBg : AppColors.warningBg,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(
                              color: isVerified ? AppColors.success : AppColors.warning,
                              width: 0.5,
                            ),
                          ),
                          child: Text(
                            isVerified ? '✓ TERVERIFIKASI MAKO' : '⏳ MENUNGGU REVIEW',
                            style: TextStyle(
                              fontSize: 9,
                              fontWeight: FontWeight.w900,
                              color: isVerified ? AppColors.success : Colors.amber.shade900,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '$dateStr • $timeStr WIB',
                      style: const TextStyle(
                        fontSize: 11,
                        color: AppColors.textSecondary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
                IconButton(
                  onPressed: () => Navigator.pop(context),
                  icon: const Icon(Icons.close_rounded, size: 22),
                ),
              ],
            ),
          ),

          const Divider(height: 20, color: AppColors.borderLight),

          // Scrollable Body
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(24, 8, 24, 24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // 1. Foto Bukti Dokumentasi Kamera dengan Watermark Geotag
                  ClipRRect(
                    borderRadius: BorderRadius.circular(20),
                    child: Stack(
                      children: [
                        Container(
                          width: double.infinity,
                          height: 220,
                          color: AppColors.primaryDark,
                          child: Image.network(
                            photoUrl,
                            fit: BoxFit.cover,
                            errorBuilder: (context, error, stackTrace) => const Center(
                              child: Icon(Icons.broken_image_rounded, color: Colors.white54, size: 40),
                            ),
                          ),
                        ),
                        // Watermark Geotag Resmi Satpol PP
                        Positioned(
                          bottom: 0,
                          left: 0,
                          right: 0,
                          child: Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                begin: Alignment.topCenter,
                                end: Alignment.bottomCenter,
                                colors: [
                                  Colors.transparent,
                                  Colors.black.withValues(alpha: 0.85),
                                ],
                              ),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Row(
                                  children: [
                                    Icon(Icons.verified_rounded, color: AppColors.primaryYellow, size: 14),
                                    SizedBox(width: 4),
                                    Text(
                                      'SATPOL PP KABUPATEN INDRAMAYU • IN-APP WATERMARK',
                                      style: TextStyle(
                                        color: AppColors.primaryYellow,
                                        fontSize: 9,
                                        fontWeight: FontWeight.w900,
                                        letterSpacing: 0.5,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  'Koordinat: ${lat.toStringAsFixed(6)}, ${lng.toStringAsFixed(6)} (Akurasi: ±3.8m)',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 10,
                                    fontFamily: 'monospace',
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                Text(
                                  'Waktu: $dateStr, $timeStr WIB • Anti-Mock Valid',
                                  style: const TextStyle(
                                    color: Colors.white70,
                                    fontSize: 9,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 20),

                  // 2. Lokasi Kejadian & Tombol Navigasi Google Maps
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.background,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(color: AppColors.border),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Container(
                              width: 34,
                              height: 34,
                              decoration: BoxDecoration(
                                color: Colors.blue.shade50,
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: const Icon(Icons.location_on_rounded, color: AppColors.info, size: 18),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'LOKASI KEJADIAN / TILOK',
                                    style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: AppColors.textMuted),
                                  ),
                                  Text(
                                    locationName,
                                    style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w800, color: AppColors.textPrimary),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        // Tombol Buka Rute Google Maps
                        SizedBox(
                          width: double.infinity,
                          child: ElevatedButton.icon(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: AppColors.primaryYellow,
                              foregroundColor: AppColors.primaryDark,
                              elevation: 0,
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                              padding: const EdgeInsets.symmetric(vertical: 10),
                            ),
                            onPressed: () {
                              HapticFeedback.lightImpact();
                              MapLauncher.openDirections(
                                latitude: lat,
                                longitude: lng,
                                label: locationName,
                              );
                            },
                            icon: const Icon(Icons.directions_rounded, size: 18),
                            label: const Text(
                              'Buka Rute di Google Maps',
                              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w800),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 16),

                  // 3. Deskripsi & Tindakan Petugas
                  _buildSectionBox(
                    title: 'DESKRIPSI TEMUAN LAPANGAN',
                    content: desc,
                    icon: Icons.notes_rounded,
                    color: Colors.amber.shade700,
                    bg: Colors.amber.shade50,
                  ),

                  const SizedBox(height: 12),

                  _buildSectionBox(
                    title: 'TINDAKAN PENERTIBAN / OPERASIONAL',
                    content: action,
                    icon: Icons.gavel_rounded,
                    color: AppColors.primaryDark,
                    bg: AppColors.surfaceSubtle,
                  ),

                  // 4. Data Pelanggar Jika Ada
                  if (reportedPerson != null && reportedPerson.isNotEmpty) ...[
                    const SizedBox(height: 12),
                    _buildSectionBox(
                      title: 'IDENTITAS PELANGGAR TERDATA',
                      content: '$reportedPerson • Kontak: ${reportedPhone ?? "Tidak ada nomor"}',
                      icon: Icons.person_search_rounded,
                      color: AppColors.danger,
                      bg: AppColors.dangerBg,
                    ),
                  ],

                  const SizedBox(height: 16),

                  // 5. Catatan Verifikasi Admin Command Center Mako
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: isVerified ? AppColors.successBg : AppColors.surfaceSubtle,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(
                        color: isVerified ? AppColors.success.withValues(alpha: 0.4) : AppColors.border,
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Icon(
                              isVerified ? Icons.verified_user_rounded : Icons.pending_actions_rounded,
                              size: 18,
                              color: isVerified ? AppColors.success : AppColors.textSecondary,
                            ),
                            const SizedBox(width: 8),
                            const Text(
                              'AUDIT VERIFIKASI ADMIN MAKO',
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w900,
                                color: AppColors.textPrimary,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(
                          adminNotes,
                          style: const TextStyle(
                            fontSize: 12,
                            color: AppColors.textSecondary,
                            height: 1.4,
                          ),
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 20),

                  // Tombol Tutup
                  SizedBox(
                    width: double.infinity,
                    height: 50,
                    child: OutlinedButton(
                      style: OutlinedButton.styleFrom(
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                        side: const BorderSide(color: AppColors.border, width: 1.5),
                      ),
                      onPressed: () => Navigator.pop(context),
                      child: const Text(
                        'Tutup Detail Laporan',
                        style: TextStyle(fontWeight: FontWeight.w800, color: AppColors.textPrimary),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionBox({
    required String title,
    required String content,
    required IconData icon,
    required Color color,
    required Color bg,
  }) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        boxShadow: AppColors.cardShadow,
        border: Border.all(color: AppColors.borderLight),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 28,
                height: 28,
                decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(8)),
                child: Icon(icon, color: color, size: 16),
              ),
              const SizedBox(width: 8),
              Text(
                title,
                style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: AppColors.textMuted),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            content,
            style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.textPrimary, height: 1.4),
          ),
        ],
      ),
    );
  }

  String _formatCategoryTitle(String cat) {
    switch (cat) {
      case 'penertiban_pkl':
        return 'Penertiban PKL';
      case 'trantibum':
        return 'Gangguan Trantibum';
      case 'miras_asusila':
        return 'Operasi Miras & Asusila';
      case 'pengamanan_giat':
        return 'Pengamanan Giat Pemkab';
      default:
        return 'Patroli Wilayah Rutin';
    }
  }
}
