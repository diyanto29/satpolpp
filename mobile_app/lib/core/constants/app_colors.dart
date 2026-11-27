import 'package:flutter/material.dart';

// ============================================================================
// [SKRIPSI - BAB 3 & 4] DESIGN SYSTEM COLOR TOKENS (Shipora Fleet & Patrol)
// ============================================================================
// Token warna resmi sistem Satpol PP:
// - Canvas warm light (#F8F9FA)
// - Signature Yellow Pill CTA (#FACC15)
// - Dark Slate (#0F172A)
// - Soft diffused shadows (Tanpa border hitam tebal)
class AppColors {
  // Canvas & Background (Shipora Warm Light)
  static const Color background = Color(0xFFF8F9FA);
  static const Color card = Color(0xFFFFFFFF);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color surfaceSubtle = Color(0xFFF1F5F9);

  // Signature Accent
  static const Color primaryYellow = Color(0xFFFACC15);
  static const Color primaryDark = Color(0xFF0F172A);
  static const Color yellowHover = Color(0xFFEAB308);

  // Status & Badges
  static const Color success = Color(0xFF10B981);
  static const Color successBg = Color(0xFFECFDF5);

  static const Color warning = Color(0xFFF59E0B);
  static const Color warningBg = Color(0xFFFFFBEB);

  static const Color danger = Color(0xFFEF4444);
  static const Color dangerBg = Color(0xFFFEF2F2);

  static const Color info = Color(0xFF3B82F6);
  static const Color infoBg = Color(0xFFEFF6FF);

  static const Color purple = Color(0xFF8B5CF6);
  static const Color purpleBg = Color(0xFFF5F3FF);

  // Text Hierarchy
  static const Color textPrimary = Color(0xFF0F172A);
  static const Color textSecondary = Color(0xFF475569);
  static const Color textMuted = Color(0xFF94A3B8);

  // Borders & Dividers
  static const Color border = Color(0xFFE2E8F0);
  static const Color borderLight = Color(0xFFF8FAFC);

  // Shipora Soft Diffused Shadows
  static List<BoxShadow> get cardShadow => [
        const BoxShadow(
          color: Color(0x0D0F172A), // 5% opacity
          blurRadius: 20,
          offset: Offset(0, 4),
        ),
        const BoxShadow(
          color: Color(0x050F172A), // 2% opacity
          blurRadius: 6,
          offset: Offset(0, 2),
        ),
      ];

  static List<BoxShadow> get yellowGlow => [
        BoxShadow(
          color: primaryYellow.withOpacity(0.35),
          blurRadius: 18,
          offset: const Offset(0, 6),
        ),
      ];

  static List<BoxShadow> get dangerGlow => [
        BoxShadow(
          color: danger.withOpacity(0.35),
          blurRadius: 18,
          offset: const Offset(0, 6),
        ),
      ];
}
