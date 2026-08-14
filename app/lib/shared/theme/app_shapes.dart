import 'package:flutter/material.dart';

import 'app_tokens.dart';

/// Non-ColorScheme brand/layout values derived from [AppTokens].
///
/// Widgets read this via `Theme.of(context).extension<AppShapes>()`.
@immutable
class AppShapes extends ThemeExtension<AppShapes> {
  final String logo;
  final String icon;
  final String brandLine1;
  final String brandLine2;
  final double radius;
  final double radiusSmall;
  final double radiusXL;
  final double controlHeight;
  final List<BoxShadow> shadow;
  final LinearGradient brandGradient;
  final LinearGradient primaryGradient;
  final Color accentDark;
  final Color warning;
  final Color pageBg;

  const AppShapes({
    required this.logo,
    required this.icon,
    required this.brandLine1,
    required this.brandLine2,
    required this.radius,
    required this.radiusSmall,
    required this.radiusXL,
    required this.controlHeight,
    required this.shadow,
    required this.brandGradient,
    required this.primaryGradient,
    required this.accentDark,
    required this.warning,
    required this.pageBg,
  });

  static AppShapes fromTokens({required bool dark}) => AppShapes(
        logo: AppTokens.logo,
        icon: AppTokens.icon,
        brandLine1: AppTokens.brandLine1,
        brandLine2: AppTokens.brandLine2,
        radius: AppTokens.radius,
        radiusSmall: AppTokens.radiusSmall,
        radiusXL: AppTokens.radiusXL,
        controlHeight: AppTokens.controlHeight,
        shadow: AppTokens.shadowSoft,
        brandGradient: AppTokens.brandGradient,
        primaryGradient: AppTokens.primaryGradient,
        accentDark: AppTokens.accentDark,
        warning: AppTokens.warning,
        pageBg: dark ? AppTokens.pageBgDark : AppTokens.pageBg,
      );

  static AppShapes of(BuildContext context) {
    final ext = Theme.of(context).extension<AppShapes>();
    assert(ext != null, 'AppShapes missing — wrap with AppTheme');
    return ext!;
  }

  @override
  AppShapes copyWith({
    String? logo,
    String? icon,
    String? brandLine1,
    String? brandLine2,
    double? radius,
    double? radiusSmall,
    double? radiusXL,
    double? controlHeight,
    List<BoxShadow>? shadow,
    LinearGradient? brandGradient,
    LinearGradient? primaryGradient,
    Color? accentDark,
    Color? warning,
    Color? pageBg,
  }) {
    return AppShapes(
      logo: logo ?? this.logo,
      icon: icon ?? this.icon,
      brandLine1: brandLine1 ?? this.brandLine1,
      brandLine2: brandLine2 ?? this.brandLine2,
      radius: radius ?? this.radius,
      radiusSmall: radiusSmall ?? this.radiusSmall,
      radiusXL: radiusXL ?? this.radiusXL,
      controlHeight: controlHeight ?? this.controlHeight,
      shadow: shadow ?? this.shadow,
      brandGradient: brandGradient ?? this.brandGradient,
      primaryGradient: primaryGradient ?? this.primaryGradient,
      accentDark: accentDark ?? this.accentDark,
      warning: warning ?? this.warning,
      pageBg: pageBg ?? this.pageBg,
    );
  }

  @override
  AppShapes lerp(ThemeExtension<AppShapes>? other, double t) {
    if (other is! AppShapes) return this;
    return t < 0.5 ? this : other;
  }
}
