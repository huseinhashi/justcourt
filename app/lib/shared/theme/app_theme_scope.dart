import 'package:flutter/material.dart';

/// Persists/restores [ThemeMode]. Host app supplies the load/save hooks —
/// shared kit stays storage-agnostic.
class AppThemeController {
  AppThemeController({
    ThemeMode initial = ThemeMode.light,
    Future<ThemeMode?> Function()? load,
    this.save,
  }) : themeMode = ValueNotifier<ThemeMode>(initial) {
    load?.call().then((saved) {
      if (saved != null) themeMode.value = saved;
    });
  }

  final ValueNotifier<ThemeMode> themeMode;
  final void Function(ThemeMode mode)? save;

  void toggleLightDark() {
    themeMode.value =
        themeMode.value == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
    save?.call(themeMode.value);
  }

  void dispose() => themeMode.dispose();
}

/// App-level theme toggle. Only theme lives here — not responsive layout.
class AppThemeScope extends StatefulWidget {
  final Widget child;
  final Future<ThemeMode?> Function()? load;
  final void Function(ThemeMode mode)? save;

  const AppThemeScope({
    super.key,
    required this.child,
    this.load,
    this.save,
  });

  static AppThemeController of(BuildContext context) {
    final inherited =
        context.dependOnInheritedWidgetOfExactType<_AppThemeScopeInherited>();
    assert(inherited != null, 'AppThemeScope not found in widget tree');
    return inherited!.controller;
  }

  @override
  State<AppThemeScope> createState() => _AppThemeScopeState();
}

class _AppThemeScopeState extends State<AppThemeScope> {
  late final AppThemeController _controller = AppThemeController(
    load: widget.load,
    save: widget.save,
  );

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return _AppThemeScopeInherited(
      controller: _controller,
      child: widget.child,
    );
  }
}

class _AppThemeScopeInherited extends InheritedWidget {
  final AppThemeController controller;

  const _AppThemeScopeInherited({
    required this.controller,
    required super.child,
  });

  @override
  bool updateShouldNotify(covariant _AppThemeScopeInherited oldWidget) =>
      controller != oldWidget.controller;
}
