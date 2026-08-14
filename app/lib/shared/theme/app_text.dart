import 'package:flutter/material.dart';

class AppText {
  static TextStyle smallMuted(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return (t.bodySmall ?? const TextStyle()).copyWith(
      fontSize: 12,
      height: 1.2,
      fontWeight: FontWeight.w400,
      color: Theme.of(context).colorScheme.onSurfaceVariant,
    );
  }

  static TextStyle brandTitle(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return (t.titleMedium ?? const TextStyle()).copyWith(
      fontSize: 16,
      height: 1.1,
      fontWeight: FontWeight.w700,
      color: Theme.of(context).colorScheme.onSurface,
    );
  }

  static TextStyle displayLight(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final t = Theme.of(context).textTheme;
    return (t.displaySmall ?? const TextStyle()).copyWith(
      fontSize: 34,
      height: 1.05,
      fontWeight: FontWeight.w300,
      letterSpacing: -0.6,
      color: scheme.onSurfaceVariant.withValues(alpha: 0.72),
    );
  }

  static TextStyle displayBold(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return (t.displaySmall ?? const TextStyle()).copyWith(
      fontSize: 32,
      height: 1.08,
      fontWeight: FontWeight.w800,
      letterSpacing: -0.8,
      color: Theme.of(context).colorScheme.onSurface,
    );
  }

  static TextStyle money(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return (t.displaySmall ?? const TextStyle()).copyWith(
      fontSize: 34,
      height: 1.0,
      fontWeight: FontWeight.w300,
      letterSpacing: 0.2,
      color: Theme.of(context).colorScheme.onSurface,
    );
  }

  static TextStyle sectionTitle(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return (t.titleMedium ?? const TextStyle()).copyWith(
      fontSize: 16,
      height: 1.2,
      fontWeight: FontWeight.w700,
      color: Theme.of(context).colorScheme.onSurface,
    );
  }

  static TextStyle link(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return (t.bodySmall ?? const TextStyle()).copyWith(
      color: Theme.of(context).colorScheme.primary,
      fontSize: 13,
      fontWeight: FontWeight.w500,
    );
  }

  static TextStyle chip(BuildContext context, {bool active = false}) {
    final scheme = Theme.of(context).colorScheme;
    final t = Theme.of(context).textTheme;
    return (t.labelSmall ?? const TextStyle()).copyWith(
      fontSize: 12,
      fontWeight: FontWeight.w700,
      color: active ? scheme.primary : scheme.onSurfaceVariant,
    );
  }

  static TextStyle bodyBold(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return (t.bodyMedium ?? const TextStyle()).copyWith(
      fontSize: 14,
      fontWeight: FontWeight.w600,
      color: Theme.of(context).colorScheme.onSurface,
      height: 1.3,
    );
  }

  static TextStyle body(BuildContext context) {
    final t = Theme.of(context).textTheme;
    return (t.bodyMedium ?? const TextStyle()).copyWith(
      fontSize: 14,
      fontWeight: FontWeight.w400,
      color: Theme.of(context).colorScheme.onSurface,
      height: 1.4,
    );
  }
}
