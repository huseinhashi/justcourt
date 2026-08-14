import 'package:flutter/material.dart';

import '../responsive/app_responsive.dart';
import '../theme/app_shapes.dart';

/// Rounded card with padding and light shadow.
class AppCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry padding;
  final VoidCallback? onTap;
  final Color? color;
  final double? radius;

  const AppCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.onTap,
    this.color,
    this.radius,
  });

  @override
  Widget build(BuildContext context) {
    final shapes = AppShapes.of(context);
    final scheme = Theme.of(context).colorScheme;
    final bg = color ?? scheme.surface;
    final effectiveRadius = radius ?? shapes.radius;
    final card = Container(
      padding: padding,
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(effectiveRadius),
        border: Border.all(color: scheme.outline.withValues(alpha: 0.7)),
        boxShadow: shapes.shadow,
      ),
      child: child,
    );

    if (onTap == null) return card;
    return Material(
      color: Colors.transparent,
      child: InkWell(
        borderRadius: BorderRadius.circular(effectiveRadius),
        onTap: onTap,
        child: card,
      ),
    );
  }
}

/// Primary gradient CTA button.
class AppPrimaryButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final bool fullWidth;
  final bool isLoading;

  const AppPrimaryButton({
    super.key,
    required this.label,
    this.onPressed,
    this.fullWidth = true,
    this.isLoading = false,
  });

  @override
  Widget build(BuildContext context) {
    final shapes = AppShapes.of(context);
    return SizedBox(
      height: shapes.controlHeight,
      width: fullWidth ? double.infinity : null,
      child: DecoratedBox(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(shapes.radiusXL),
          gradient: shapes.primaryGradient,
          boxShadow: shapes.shadow,
        ),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            borderRadius: BorderRadius.circular(shapes.radiusXL),
            onTap: isLoading ? null : onPressed,
            child: Center(
              child: isLoading
                  ? const SizedBox(
                      width: 24,
                      height: 24,
                      child: CircularProgressIndicator(
                        color: Colors.white,
                        strokeWidth: 2,
                      ),
                    )
                  : Text(
                      label,
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w700,
                        letterSpacing: 0.2,
                        fontSize: 15,
                      ),
                    ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Secondary outlined / muted action.
class AppSecondaryButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final bool fullWidth;

  const AppSecondaryButton({
    super.key,
    required this.label,
    this.onPressed,
    this.fullWidth = false,
  });

  @override
  Widget build(BuildContext context) {
    final shapes = AppShapes.of(context);
    final child = OutlinedButton(
      onPressed: onPressed,
      style: OutlinedButton.styleFrom(
        minimumSize: Size(fullWidth ? double.infinity : 0, shapes.controlHeight),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(shapes.radiusXL),
        ),
      ),
      child: Text(label.toUpperCase()),
    );
    return fullWidth ? SizedBox(width: double.infinity, child: child) : child;
  }
}

/// Destructive action (delete / cancel order).
class AppDangerButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final bool fullWidth;

  const AppDangerButton({
    super.key,
    required this.label,
    this.onPressed,
    this.fullWidth = false,
  });

  @override
  Widget build(BuildContext context) {
    final child = TextButton(
      onPressed: onPressed,
      style: TextButton.styleFrom(
        foregroundColor: Theme.of(context).colorScheme.error,
        minimumSize: Size(
          fullWidth ? double.infinity : 0,
          AppShapes.of(context).controlHeight,
        ),
      ),
      child: Text(label.toUpperCase()),
    );
    return fullWidth ? SizedBox(width: double.infinity, child: child) : child;
  }
}

/// Save / Cancel / Delete row on desktop; stacked on phone.
class AppActionBar extends StatelessWidget {
  final Widget? primary;
  final Widget? secondary;
  final Widget? destructive;
  final double spacing;

  const AppActionBar({
    super.key,
    this.primary,
    this.secondary,
    this.destructive,
    this.spacing = 12,
  });

  @override
  Widget build(BuildContext context) {
    final kids = <Widget>[
      ?primary,
      ?secondary,
      ?destructive,
    ];
    if (kids.isEmpty) return const SizedBox.shrink();

    if (AppResponsive.isPhone(context)) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (var i = 0; i < kids.length; i++) ...[
            if (i > 0) SizedBox(height: spacing),
            kids[i],
          ],
        ],
      );
    }

    return Row(
      children: [
        for (var i = 0; i < kids.length; i++) ...[
          if (i > 0) SizedBox(width: spacing),
          Flexible(child: kids[i]),
        ],
      ],
    );
  }
}
