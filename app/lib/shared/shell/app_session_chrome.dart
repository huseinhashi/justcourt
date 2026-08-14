import 'package:flutter/material.dart';

/// Host app provides session fields for drawer header + app-bar account menu.
class AppSessionChrome extends InheritedWidget {
  final String? profileImageUrl;
  final String? userName;
  final String? userRoleLabel;
  final Future<void> Function(BuildContext context) onLogout;

  const AppSessionChrome({
    super.key,
    required this.onLogout,
    this.profileImageUrl,
    this.userName,
    this.userRoleLabel,
    required super.child,
  });

  static AppSessionChrome? maybeOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<AppSessionChrome>();

  static AppSessionChrome of(BuildContext context) {
    final v = maybeOf(context);
    assert(v != null, 'AppSessionChrome not found in widget tree');
    return v!;
  }

  @override
  bool updateShouldNotify(covariant AppSessionChrome oldWidget) =>
      profileImageUrl != oldWidget.profileImageUrl ||
      userName != oldWidget.userName ||
      userRoleLabel != oldWidget.userRoleLabel;
}
