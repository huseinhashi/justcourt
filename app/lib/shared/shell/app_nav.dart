import 'package:flutter/material.dart';

/// Where a [NavItem] may appear in the shell chrome.
enum NavPlacement { bottom, drawer, rail }

/// Menu action hooks provided by the shell to its pages. See [ShellActions.of].
class ShellActions extends InheritedWidget {
  final VoidCallback openMenu;
  final VoidCallback openProfile;

  const ShellActions({
    super.key,
    required this.openMenu,
    required this.openProfile,
    required super.child,
  });

  static ShellActions? maybeOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<ShellActions>();

  static ShellActions of(BuildContext context) {
    final v = maybeOf(context);
    assert(v != null, 'ShellActions not found in widget tree');
    return v!;
  }

  @override
  bool updateShouldNotify(covariant ShellActions oldWidget) =>
      openMenu != oldWidget.openMenu || openProfile != oldWidget.openProfile;
}

/// A single menu destination. [R] is the product's role enum (see `core/app_nav.dart`).
class NavItem<R extends Enum> {
  final String id;
  final String label;
  final IconData icon;
  final IconData selectedIcon;
  final Set<R> roles;
  final Set<NavPlacement> placements;

  const NavItem({
    required this.id,
    required this.label,
    required this.icon,
    required this.selectedIcon,
    required this.roles,
    required this.placements,
  });
}

/// Filter helpers over a product-owned `items` list. Role-agnostic — copy
/// as-is; product code owns the role enum and the item list.
abstract final class AppNav {
  static List<NavItem<R>> pageItemsForRole<R extends Enum>(
    List<NavItem<R>> items,
    R role,
  ) =>
      items.where((e) => e.roles.contains(role)).toList();

  static List<String> pageIdsForRole<R extends Enum>(
    List<NavItem<R>> items,
    R role,
  ) =>
      pageItemsForRole(items, role).map((e) => e.id).toList();

  static List<NavItem<R>> bottomItemsForRole<R extends Enum>(
    List<NavItem<R>> items,
    R role, {
    int maxItems = 5,
  }) =>
      pageItemsForRole(items, role)
          .where((e) => e.placements.contains(NavPlacement.bottom))
          .take(maxItems)
          .toList();

  static List<NavItem<R>> drawerItemsForRole<R extends Enum>(
    List<NavItem<R>> items,
    R role,
  ) =>
      pageItemsForRole(items, role)
          .where((e) => e.placements.contains(NavPlacement.drawer))
          .toList();

  static List<NavItem<R>> railItemsForRole<R extends Enum>(
    List<NavItem<R>> items,
    R role,
  ) =>
      pageItemsForRole(items, role)
          .where((e) => e.placements.contains(NavPlacement.rail))
          .toList();

  static int indexOfId<R extends Enum>(
    List<NavItem<R>> items,
    R role,
    String id,
  ) {
    final ids = pageIdsForRole(items, role);
    final i = ids.indexOf(id);
    return i < 0 ? 0 : i;
  }

  static int bottomSlotForIndex<R extends Enum>(
    List<NavItem<R>> items,
    R role,
    int pageIndex,
  ) {
    final ids = pageIdsForRole(items, role);
    if (pageIndex < 0 || pageIndex >= ids.length) return -1;
    final id = ids[pageIndex];
    return bottomItemsForRole(items, role).indexWhere((e) => e.id == id);
  }

  static bool isDrawerId<R extends Enum>(
    List<NavItem<R>> items,
    R role,
    String id,
  ) =>
      drawerItemsForRole(items, role).any((e) => e.id == id);
}
