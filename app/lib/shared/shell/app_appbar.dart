import 'package:flutter/material.dart';

import '../theme/app_shapes.dart';
import 'app_app_actions.dart';

/// Header: â˜°/back Â· brand Â· theme + profile menu.
class AppAppBar extends StatelessWidget implements PreferredSizeWidget {
  final VoidCallback? onMenu;
  final VoidCallback? onOpenProfile;
  final bool showAppActions;
  final bool filled;
  final IconData leadingIcon;

  const AppAppBar({
    super.key,
    this.onMenu,
    this.onOpenProfile,
    this.showAppActions = true,
    required this.filled,
    this.leadingIcon = Icons.menu_rounded,
  });

  @override
  Size get preferredSize => const Size.fromHeight(kToolbarHeight);

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final shapes = AppShapes.of(context);
    final top = MediaQuery.paddingOf(context).top;
    final bg = filled ? scheme.surface : Colors.transparent;
    final buttonBg = filled
        ? scheme.surface
        : (Theme.of(context).brightness == Brightness.dark
            ? scheme.surface.withValues(alpha: 0.72)
            : Colors.white.withValues(alpha: 0.88));

    return AnimatedContainer(
      duration: const Duration(milliseconds: 180),
      color: bg,
      child: Padding(
        padding: EdgeInsets.fromLTRB(16, top, 16, 0),
        child: SizedBox(
          height: kToolbarHeight,
          child: Row(
            children: [
              if (onMenu != null)
                _RoundButton(icon: leadingIcon, bg: buttonBg, onTap: onMenu)
              else
                const SizedBox(width: 44),
              const Spacer(),
              Row(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(14),
                    child: Container(
                      width: 48,
                      height: 48,
                      decoration: BoxDecoration(
                        color: Theme.of(context).cardColor,
                      ),
                      child: Image.asset(shapes.logo, fit: BoxFit.contain),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        shapes.brandLine1,
                        style: TextStyle(
                          fontSize: 16,
                          color: scheme.onSurface.withValues(alpha: 0.55),
                          height: 1.1,
                        ),
                      ),
                      Text(
                        shapes.brandLine2,
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w500,
                          color: scheme.onSurface,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
              const Spacer(),
              if (showAppActions)
                AppAppActions(onOpenProfile: onOpenProfile)
              else
                const SizedBox(width: 44),
            ],
          ),
        ),
      ),
    );
  }
}

class _RoundButton extends StatelessWidget {
  final IconData icon;
  final Color bg;
  final VoidCallback? onTap;

  const _RoundButton({required this.icon, required this.bg, this.onTap});

  @override
  Widget build(BuildContext context) {
    return Material(
      color: bg,
      shape: const StadiumBorder(),
      child: InkWell(
        onTap: onTap,
        customBorder: const StadiumBorder(),
        child: SizedBox(
          width: 44,
          height: 44,
          child: Center(child: Icon(icon, size: 20)),
        ),
      ),
    );
  }
}

class AppSliverAppBar extends StatelessWidget {
  final VoidCallback? onMenu;
  final VoidCallback? onOpenProfile;
  final bool showAppActions;
  final IconData leadingIcon;
  final double fillThreshold;

  const AppSliverAppBar({
    super.key,
    this.onMenu,
    this.onOpenProfile,
    this.showAppActions = true,
    this.leadingIcon = Icons.menu_rounded,
    this.fillThreshold = 10,
  });

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top;
    final height = top + kToolbarHeight;
    return SliverPersistentHeader(
      pinned: true,
      delegate: _AppHeaderDelegate(
        height: height,
        onMenu: onMenu,
        onOpenProfile: onOpenProfile,
        showAppActions: showAppActions,
        leadingIcon: leadingIcon,
        fillThreshold: fillThreshold,
      ),
    );
  }
}

class _AppHeaderDelegate extends SliverPersistentHeaderDelegate {
  final double height;
  final VoidCallback? onMenu;
  final VoidCallback? onOpenProfile;
  final bool showAppActions;
  final IconData leadingIcon;
  final double fillThreshold;

  _AppHeaderDelegate({
    required this.height,
    this.onMenu,
    this.onOpenProfile,
    required this.showAppActions,
    required this.leadingIcon,
    required this.fillThreshold,
  });

  @override
  double get minExtent => height;

  @override
  double get maxExtent => height;

  @override
  Widget build(
    BuildContext context,
    double shrinkOffset,
    bool overlapsContent,
  ) {
    final filled = shrinkOffset > fillThreshold || overlapsContent;
    return AppAppBar(
      filled: filled,
      onMenu: onMenu,
      onOpenProfile: onOpenProfile,
      showAppActions: showAppActions,
      leadingIcon: leadingIcon,
    );
  }

  @override
  bool shouldRebuild(covariant _AppHeaderDelegate oldDelegate) {
    return oldDelegate.height != height ||
        oldDelegate.onMenu != onMenu ||
        oldDelegate.onOpenProfile != onOpenProfile ||
        oldDelegate.showAppActions != showAppActions ||
        oldDelegate.leadingIcon != leadingIcon ||
        oldDelegate.fillThreshold != fillThreshold;
  }
}
