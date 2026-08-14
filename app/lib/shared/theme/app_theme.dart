import 'package:flutter/material.dart';

import 'app_shapes.dart';
import 'app_tokens.dart';

class AppTheme {
  static ThemeData light() => _build(dark: false);

  static ThemeData dark() => _build(dark: true);

  static ThemeData _build({required bool dark}) {
    final brightness = dark ? Brightness.dark : Brightness.light;
    final onSurface = dark ? AppTokens.textDark : AppTokens.text;
    final muted = dark ? AppTokens.textMutedDark : AppTokens.textMuted;
    final border = dark ? AppTokens.borderDark : AppTokens.border;
    final surface = dark ? AppTokens.cardBgDark : AppTokens.cardBg;
    final pageBg = dark ? AppTokens.pageBgDark : AppTokens.pageBg;
    final fieldFill = dark ? const Color(0xFF25202B) : AppTokens.primarySoft;
    final radius = AppTokens.radiusSmall;

    final base = ThemeData(
      useMaterial3: true,
      fontFamily: 'Inter',
      brightness: brightness,
      colorScheme: ColorScheme.fromSeed(
        seedColor: AppTokens.primary,
        brightness: brightness,
        primary: AppTokens.primary,
        secondary: AppTokens.accent,
        error: AppTokens.red,
        surface: surface,
        onSurface: onSurface,
        onSurfaceVariant: muted,
        outline: border,
      ),
    );

    final rounded = BorderRadius.circular(radius);

    return base.copyWith(
      scaffoldBackgroundColor: pageBg,
      textTheme: base.textTheme.apply(
        bodyColor: onSurface,
        displayColor: onSurface,
        fontFamily: 'Inter',
      ),
      dividerColor: border,
      extensions: <ThemeExtension<dynamic>>[
        AppShapes.fromTokens(dark: dark),
      ],
      appBarTheme: AppBarTheme(
        backgroundColor: Colors.transparent,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        centerTitle: true,
        titleTextStyle: TextStyle(
          fontFamily: 'Inter',
          fontSize: 17,
          fontWeight: FontWeight.w700,
          color: onSurface,
        ),
        iconTheme: IconThemeData(color: onSurface),
      ),
      cardTheme: CardThemeData(
        color: surface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppTokens.radius),
          side: BorderSide(color: border.withValues(alpha: 0.9)),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: surface,
        indicatorColor: AppTokens.primary.withValues(alpha: dark ? 0.28 : 0.14),
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return TextStyle(
            fontFamily: 'Inter',
            fontSize: 11,
            fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
          );
        }),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: AppTokens.primary,
          foregroundColor: Colors.white,
          minimumSize: const Size(0, AppTokens.controlHeight),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppTokens.radiusXL),
          ),
          textStyle: const TextStyle(
            fontFamily: 'Inter',
            fontWeight: FontWeight.w700,
            letterSpacing: 0.2,
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: fieldFill,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        border: OutlineInputBorder(
          borderRadius: rounded,
          borderSide: BorderSide.none,
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: rounded,
          borderSide: BorderSide(color: border.withValues(alpha: 0.55)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: rounded,
          borderSide: const BorderSide(color: AppTokens.primary, width: 1.5),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: rounded,
          borderSide: const BorderSide(color: AppTokens.red),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: rounded,
          borderSide: const BorderSide(color: AppTokens.red, width: 1.5),
        ),
        labelStyle: TextStyle(color: muted, fontWeight: FontWeight.w500),
        hintStyle: TextStyle(color: muted.withValues(alpha: 0.85)),
      ),
    );
  }
}
