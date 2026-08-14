import 'package:flutter/material.dart';

import '../shared/shell/app_nav.dart';

export '../shared/shell/app_nav.dart';

/// Court mobile roles — desk roles are rejected at login.
enum AppRole { citizen, lawyer, police }

/// Court menu — 4 bottom tabs for citizen/lawyer:
/// Cases | Requests | File | Profile (New request lives on Requests).
abstract final class AppNavRegistry {
  static const shellRoute = '/shell';

  static const items = <NavItem<AppRole>>[
    NavItem(
      id: 'cases',
      label: 'Cases',
      icon: Icons.gavel_outlined,
      selectedIcon: Icons.gavel,
      roles: {AppRole.citizen, AppRole.lawyer, AppRole.police},
      placements: {NavPlacement.bottom},
    ),
    NavItem(
      id: 'appointments',
      label: 'Requests',
      icon: Icons.event_note_outlined,
      selectedIcon: Icons.event_note,
      roles: {AppRole.citizen},
      placements: {NavPlacement.bottom, NavPlacement.drawer},
    ),
    NavItem(
      id: 'file',
      label: 'File',
      icon: Icons.note_add_outlined,
      selectedIcon: Icons.note_add,
      roles: {AppRole.citizen, AppRole.lawyer},
      placements: {NavPlacement.bottom},
    ),
    NavItem(
      id: 'register',
      label: 'Register',
      icon: Icons.shield_outlined,
      selectedIcon: Icons.shield,
      roles: {AppRole.police},
      placements: {NavPlacement.bottom},
    ),
    NavItem(
      id: 'notifications',
      label: 'Alerts',
      icon: Icons.notifications_outlined,
      selectedIcon: Icons.notifications,
      roles: {AppRole.police},
      placements: {NavPlacement.bottom, NavPlacement.drawer},
    ),
    NavItem(
      id: 'profile',
      label: 'Profile',
      icon: Icons.person_outline,
      selectedIcon: Icons.person,
      roles: {AppRole.citizen, AppRole.lawyer, AppRole.police},
      placements: {NavPlacement.bottom, NavPlacement.drawer},
    ),
    NavItem(
      id: 'services',
      label: 'New request',
      icon: Icons.assignment_outlined,
      selectedIcon: Icons.assignment,
      roles: {AppRole.citizen},
      placements: {NavPlacement.drawer},
    ),
    NavItem(
      id: 'notifications',
      label: 'Notifications',
      icon: Icons.notifications_outlined,
      selectedIcon: Icons.notifications,
      roles: {AppRole.citizen, AppRole.lawyer},
      placements: {NavPlacement.drawer},
    ),
  ];

  static AppRole roleFromAuth(String? role) {
    switch (role) {
      case 'lawyer':
        return AppRole.lawyer;
      case 'police':
        return AppRole.police;
      case 'citizen':
      default:
        return AppRole.citizen;
    }
  }

  static List<NavItem<AppRole>> bottomItemsForRole(AppRole role) => items
      .where(
        (i) =>
            i.roles.contains(role) && i.placements.contains(NavPlacement.bottom),
      )
      .toList();

  static List<NavItem<AppRole>> drawerItemsForRole(AppRole role) => items
      .where(
        (i) =>
            i.roles.contains(role) && i.placements.contains(NavPlacement.drawer),
      )
      .toList();

  static List<String> pageIdsForRole(AppRole role) {
    final ids = <String>{};
    for (final i in items) {
      if (i.roles.contains(role)) ids.add(i.id);
    }
    return ids.toList();
  }

  static int indexOfId(AppRole role, String id) {
    final ids = pageIdsForRole(role);
    final idx = ids.indexOf(id);
    return idx < 0 ? 0 : idx;
  }

  static int bottomSlotForIndex(AppRole role, int pageIndex) {
    final ids = pageIdsForRole(role);
    if (pageIndex < 0 || pageIndex >= ids.length) return 0;
    final id = ids[pageIndex];
    final bottom = bottomItemsForRole(role);
    final slot = bottom.indexWhere((i) => i.id == id);
    return slot < 0 ? 0 : slot;
  }

  static bool isDrawerId(AppRole role, String id) =>
      drawerItemsForRole(role).any((i) => i.id == id);
}
