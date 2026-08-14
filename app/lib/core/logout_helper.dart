import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../providers/appointments_provider.dart';
import '../providers/auth_provider.dart';
import '../providers/cases_provider.dart';
import '../providers/courts_provider.dart';
import '../providers/citizens_provider.dart';
import '../providers/lawyers_provider.dart';
import '../providers/navigation_provider.dart';
import '../providers/notifications_provider.dart';
import 'app_routes.dart';

class LogoutHelper {
  static Future<void> logout(BuildContext context) async {
    final nav = Navigator.of(context, rootNavigator: true);

    context.read<CasesProvider>().clear();
    context.read<CourtsProvider>().clear();
    context.read<LawyersProvider>().clear();
    context.read<CitizensProvider>().clear();
    context.read<AppointmentsProvider>().clear();
    context.read<NotificationsProvider>().clear();
    context.read<NavigationProvider>().clear();
    await context.read<AuthProvider>().logoutInternal();

    nav.pushNamedAndRemoveUntil(AppRoutes.login, (route) => false);
  }
}
