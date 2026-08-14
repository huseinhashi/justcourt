import 'app_nav.dart';

abstract final class AppRoutes {
  static const login = '/login';
  static const registerCitizen = '/register';
  static const registerLawyer = '/register/lawyer';
  static const shell = AppNavRegistry.shellRoute;
  static const caseDetail = '/cases/detail';
  static const notifications = '/notifications';
  static const appointments = '/appointments';
}

class CaseRouteArgs {
  final int caseId;
  const CaseRouteArgs(this.caseId);

  static int idFrom(Object? arguments) {
    if (arguments is CaseRouteArgs) return arguments.caseId;
    if (arguments is int) return arguments;
    return int.tryParse('$arguments') ?? 0;
  }
}
