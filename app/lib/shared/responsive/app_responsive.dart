import 'package:flutter/material.dart';

/// Width breakpoint + layout helpers. Copy with `lib/shared/` into new apps.
///
/// Two tiers on purpose — phone (compact) and expanded. Add a third tier
/// only once a real tablet-first client needs it.
class AppResponsive {
  AppResponsive._();

  static const double phoneMax = 600;
  static const double expandedContentMaxWidth = 1100;

  static double widthOf(BuildContext context) =>
      MediaQuery.sizeOf(context).width;

  static bool isPhone(BuildContext context) => widthOf(context) < phoneMax;

  static bool isExpanded(BuildContext context) => !isPhone(context);

  static double pagePadding(BuildContext context) =>
      isPhone(context) ? 20 : 32;

  static double contentMaxWidth(BuildContext context) =>
      isPhone(context) ? double.infinity : expandedContentMaxWidth;

  static int gridCount(BuildContext context, {int phone = 2, int expanded = 4}) =>
      isPhone(context) ? phone : expanded;

  /// Centers [child] with a max width on expanded screens; passthrough on phone.
  static Widget constrain(BuildContext context, {required Widget child}) {
    final max = contentMaxWidth(context);
    if (!max.isFinite) return child;
    return Align(
      alignment: Alignment.topCenter,
      child: ConstrainedBox(
        constraints: BoxConstraints(maxWidth: max),
        child: child,
      ),
    );
  }

  /// Sliver equivalent of [constrain] — use inside a [CustomScrollView] so a
  /// full-bleed app bar sliver can sit alongside a capped, centered body sliver.
  static Widget constrainSliver(BuildContext context, {required Widget sliver}) {
    final max = contentMaxWidth(context);
    if (!max.isFinite) return sliver;
    final inset = (widthOf(context) - max) / 2;
    if (inset <= 0) return sliver;
    return SliverPadding(
      padding: EdgeInsets.symmetric(horizontal: inset),
      sliver: sliver,
    );
  }
}

class ResponsiveLayout extends StatelessWidget {
  final Widget mobile;
  final Widget expanded;

  const ResponsiveLayout({
    super.key,
    required this.mobile,
    required this.expanded,
  });

  @override
  Widget build(BuildContext context) {
    return AppResponsive.isPhone(context) ? mobile : expanded;
  }
}
