import 'package:flutter/material.dart';

/// Design tokens — Digital Court navy / gold / paper.
class AppTokens {
  static const String logo = 'assets/logo.png';
  static const String icon = 'assets/logo.png';
  static const String brandLine1 = 'Digital Court';
  static const String brandLine2 = 'Legal Services';

  static const Color primary = Color(0xFF152238);
  static const Color primaryDark = Color(0xFF0F1A2A);
  static const Color primarySoft = Color(0xFFE8EEF6);
  static const Color accent = Color(0xFFB8892B);
  static const Color accentDark = Color(0xFF9A7324);
  static const Color red = Color(0xFFB91C1C);
  static const Color warning = Color(0xFFB8892B);

  static const Color pageBg = Color(0xFFF7F6F2);
  static const Color cardBg = Color(0xFFFFFFFF);
  static const Color text = Color(0xFF1E293B);
  static const Color textMuted = Color(0xFF64748B);
  static const Color border = Color(0xFFE2E8F0);

  static const Color pageBgDark = Color(0xFF0F172A);
  static const Color cardBgDark = Color(0xFF1E293B);
  static const Color textDark = Color(0xFFF8FAFC);
  static const Color textMutedDark = Color(0xFF94A3B8);
  static const Color borderDark = Color(0xFF334155);

  static const double radius = 16;
  static const double radiusSmall = 12;
  static const double radiusXL = 22;
  static const double controlHeight = 52;

  static const List<BoxShadow> shadow = [
    BoxShadow(
      color: Color(0x14152238),
      blurRadius: 20,
      offset: Offset(0, 8),
    ),
  ];

  static const List<BoxShadow> shadowSoft = [
    BoxShadow(
      color: Color(0x0A152238),
      blurRadius: 12,
      offset: Offset(0, 4),
    ),
  ];

  static const LinearGradient brandGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF1F3357), primary],
  );

  static const LinearGradient primaryGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF1F3357), primary],
  );

  static const LinearGradient authBackdrop = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [
      Color(0xFF152238),
      Color(0xFF1F3357),
      Color(0xFFF7F6F2),
    ],
    stops: [0.0, 0.45, 1.0],
  );

  static const LinearGradient authBackdropDark = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: [
      Color(0xFF0A1220),
      Color(0xFF152238),
      Color(0xFF0F172A),
    ],
  );
}
