import 'package:flutter/material.dart';

import '../theme/app_shapes.dart';

class AppScaffold extends StatelessWidget {
  final Widget body;
  final Widget? bottomNavigationBar;
  final Widget? drawer;
  final Color? backgroundColor;
  final Key? scaffoldKey;

  const AppScaffold({
    super.key,
    required this.body,
    this.bottomNavigationBar,
    this.drawer,
    this.backgroundColor,
    this.scaffoldKey,
  });

  @override
  Widget build(BuildContext context) {
    final bg = backgroundColor ?? AppShapes.of(context).pageBg;
    return Scaffold(
      key: scaffoldKey,
      backgroundColor: bg,
      drawer: drawer,
      body: ColoredBox(
        color: bg,
        child: SafeArea(
          bottom: false,
          top: false,
          child: body,
        ),
      ),
      bottomNavigationBar: bottomNavigationBar,
    );
  }
}
