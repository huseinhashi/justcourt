import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'core/api_client.dart';
import 'core/app_routes.dart';
import 'core/logout_helper.dart';
import 'core/storage_service.dart';
import 'providers/appointments_provider.dart';
import 'providers/auth_provider.dart';
import 'providers/cases_provider.dart';
import 'providers/courts_provider.dart';
import 'providers/citizens_provider.dart';
import 'providers/lawyers_provider.dart';
import 'providers/navigation_provider.dart';
import 'providers/notifications_provider.dart';
import 'screens/app_shell.dart';
import 'screens/auth/login_screen.dart';
import 'screens/auth/register_citizen_screen.dart';
import 'screens/auth/register_lawyer_screen.dart';
import 'screens/auth/splash_screen.dart';
import 'screens/cases/cases_screen.dart';
import 'screens/cases/case_detail_screen.dart';
import 'shared/shared.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  AppImage.urlOf = ApiConfig.imageUrl;

  runApp(
    AppThemeScope(
      load: StorageService().getThemeMode,
      save: StorageService().setThemeMode,
      child: MultiProvider(
        providers: [
          ChangeNotifierProvider(create: (_) => NavigationProvider()),
          ChangeNotifierProvider(create: (_) => CasesProvider()),
          ChangeNotifierProvider(create: (_) => CourtsProvider()),
          ChangeNotifierProvider(create: (_) => LawyersProvider()),
          ChangeNotifierProvider(create: (_) => CitizensProvider()),
          ChangeNotifierProvider(create: (_) => AppointmentsProvider()),
          ChangeNotifierProvider(create: (_) => NotificationsProvider()),
          ChangeNotifierProvider(
            create: (_) => AuthProvider()..initializeAuth(),
          ),
        ],
        child: const CourtApp(),
      ),
    ),
  );
}

class CourtApp extends StatelessWidget {
  const CourtApp({super.key});

  @override
  Widget build(BuildContext context) {
    final appState = AppThemeScope.of(context);

    return ValueListenableBuilder<ThemeMode>(
      valueListenable: appState.themeMode,
      builder: (context, mode, _) {
        return MaterialApp(
          debugShowCheckedModeBanner: false,
          title: 'Digital Court',
          themeMode: mode,
          theme: AppTheme.light(),
          darkTheme: AppTheme.dark(),
          scaffoldMessengerKey: AppFeedback.scaffoldMessengerKey,
          scrollBehavior: const CourtScrollBehavior(),
          builder: (context, child) {
            final auth = context.watch<AuthProvider>();
            final m = MediaQuery.of(context);
            final scaled = m.textScaler.scale(14) / 14;
            final clamped = scaled.clamp(1.0, 1.4).toDouble();
            return MediaQuery(
              data: m.copyWith(textScaler: TextScaler.linear(clamped)),
              child: AppSessionChrome(
                profileImageUrl: null,
                userName: auth.user?.fullName,
                userRoleLabel: auth.user?.role.replaceAll('_', ' '),
                onLogout: LogoutHelper.logout,
                child: child!,
              ),
            );
          },
          home: const SplashScreen(),
          routes: {
            AppRoutes.login: (_) => const LoginScreen(),
            AppRoutes.registerCitizen: (_) => const RegisterCitizenScreen(),
            AppRoutes.registerLawyer: (_) => const RegisterLawyerScreen(),
            AppRoutes.shell: (_) => const AppShell(),
            AppRoutes.caseDetail: (_) => const CaseDetailScreen(),
          },
        );
      },
    );
  }
}

class CourtScrollBehavior extends MaterialScrollBehavior {
  const CourtScrollBehavior();

  @override
  Set<PointerDeviceKind> get dragDevices => {
        PointerDeviceKind.touch,
        PointerDeviceKind.mouse,
        PointerDeviceKind.trackpad,
      };
}
