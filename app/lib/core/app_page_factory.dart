import 'package:flutter/material.dart';

import '../core/app_nav.dart';
import '../screens/cases/cases_screen.dart';
import '../screens/cases/file_case_screen.dart';
import '../screens/cases/register_case_screen.dart';
import '../screens/home/profile_screen.dart';
import '../screens/inbox/notifications_screen.dart';
import '../screens/services/appointments_screen.dart';
import '../screens/services/request_service_screen.dart';

typedef NavPageBuilder = Widget Function();

abstract final class AppPageFactory {
  static final Map<AppRole, Map<String, NavPageBuilder>> _byRole = {
    AppRole.citizen: {
      'cases': () => const CasesScreen(),
      'appointments': () => const AppointmentsScreen(),
      'file': () => const FileCaseScreen(),
      'profile': () => const ProfileScreen(),
      'services': () => const RequestServiceScreen(),
      'notifications': () => const NotificationsScreen(),
    },
    AppRole.lawyer: {
      'cases': () => const CasesScreen(),
      'file': () => const FileCaseScreen(),
      'profile': () => const ProfileScreen(),
      'notifications': () => const NotificationsScreen(),
    },
    AppRole.police: {
      'cases': () => const CasesScreen(),
      'register': () => const RegisterCaseScreen(),
      'notifications': () => const NotificationsScreen(),
      'profile': () => const ProfileScreen(),
    },
  };

  static List<Widget> pagesForRole(AppRole role) {
    final builders = _byRole[role] ?? const <String, NavPageBuilder>{};
    return AppNavRegistry.pageIdsForRole(role)
        .map((id) => builders[id]?.call() ?? const SizedBox.shrink())
        .toList();
  }
}
