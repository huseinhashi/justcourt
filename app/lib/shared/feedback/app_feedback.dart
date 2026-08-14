import 'package:flutter/material.dart';

import '../theme/app_shapes.dart';

/// Global toast host (Razor `_FlashToasts` equivalent).
///
/// Prefer this for success/error that must survive a route pop.
/// Wire [scaffoldMessengerKey] on [MaterialApp].
class AppFeedback {
  AppFeedback._();

  static final GlobalKey<ScaffoldMessengerState> scaffoldMessengerKey =
      GlobalKey<ScaffoldMessengerState>();

  static ScaffoldMessengerState? _messenger(BuildContext? context) {
    return scaffoldMessengerKey.currentState ??
        (context != null ? ScaffoldMessenger.maybeOf(context) : null);
  }

  static void success(BuildContext? context, String message) {
    _show(context, message, colorOf: (shapes, scheme) => shapes.accentDark);
  }

  static void error(BuildContext? context, String message) {
    _show(context, message, colorOf: (shapes, scheme) => scheme.error);
  }

  static void info(BuildContext? context, String message) {
    _show(context, message, colorOf: (shapes, scheme) => scheme.primary);
  }

  static void clear(BuildContext? context) {
    _messenger(context)?.hideCurrentSnackBar();
  }

  static void _show(
    BuildContext? context,
    String message, {
    required Color Function(AppShapes shapes, ColorScheme scheme) colorOf,
  }) {
    final messenger = _messenger(context);
    if (messenger == null) return;

    final themeContext = context ?? scaffoldMessengerKey.currentContext;
    final backgroundColor = themeContext != null
        ? colorOf(AppShapes.of(themeContext), Theme.of(themeContext).colorScheme)
        : Colors.black87;
    messenger
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text(message),
          backgroundColor: backgroundColor,
          behavior: SnackBarBehavior.floating,
        ),
      );
  }
}
