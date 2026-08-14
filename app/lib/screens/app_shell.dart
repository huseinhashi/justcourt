import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../core/app_nav.dart';
import '../core/app_page_factory.dart';
import '../providers/auth_provider.dart';
import '../providers/navigation_provider.dart';
import '../shared/shared.dart';

/// Court wiring around the shared shell chrome.
class AppShell extends StatefulWidget {
  const AppShell({super.key});

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  final _scaffoldKey = GlobalKey<ScaffoldState>();
  AuthProvider? _auth;

  void _openDrawer() => _scaffoldKey.currentState?.openDrawer();

  void _openProfile() => context.read<NavigationProvider>().goToId('profile');

  @override
  void initState() {
    super.initState();
    // First sync can't happen until after the first frame — provider values
    // read here may still be mid-initialization during initState.
    WidgetsBinding.instance.addPostFrameCallback((_) => _syncRole());
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final auth = context.read<AuthProvider>();
    if (!identical(_auth, auth)) {
      _auth?.removeListener(_onAuthChanged);
      _auth = auth;
      _auth!.addListener(_onAuthChanged);
    }
  }

  @override
  void dispose() {
    _auth?.removeListener(_onAuthChanged);
    super.dispose();
  }

  void _onAuthChanged() => _syncRole();

  /// Keeps [NavigationProvider.role] in lock-step with the signed-in user.
  /// Runs from lifecycle hooks / listeners only — never from [build].
  void _syncRole() {
    if (!mounted) return;
    final auth = context.read<AuthProvider>();
    final nav = context.read<NavigationProvider>();
    final role = AppNavRegistry.roleFromAuth(auth.role);
    if (nav.role != role) nav.setRole(role);
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final role = AppNavRegistry.roleFromAuth(auth.role);
    final nav = context.watch<NavigationProvider>();

    final drawerItems = AppNavRegistry.drawerItemsForRole(role);
    final bottomItems = AppNavRegistry.bottomItemsForRole(role);
    final currentId = nav.currentId;
    final wide = AppResponsive.isExpanded(context);

    final body = IndexedStack(
      index: nav.currentIndex,
      children: AppPageFactory.pagesForRole(role),
    );

    return ShellActions(
      openMenu: _openDrawer,
      openProfile: _openProfile,
      child: AppScaffold(
        scaffoldKey: _scaffoldKey,
        drawer: AppDrawer(
          items: drawerItems,
          selectedId:
              AppNavRegistry.isDrawerId(role, currentId) ? currentId : null,
          onSelect: nav.goToId,
        ),
        body: wide
            ? Row(
                children: [
                  NavigationRail(
                    selectedIndex: nav.bottomSlot >= 0 ? nav.bottomSlot : null,
                    onDestinationSelected: nav.setBottomTab,
                    labelType: NavigationRailLabelType.all,
                    destinations: [
                      for (final item in bottomItems)
                        NavigationRailDestination(
                          icon: Icon(item.icon),
                          selectedIcon: Icon(item.selectedIcon),
                          label: Text(item.label),
                        ),
                    ],
                  ),
                  const VerticalDivider(width: 1),
                  Expanded(child: body),
                ],
              )
            : body,
        bottomNavigationBar: wide
            ? null
            : AppBottomNav(
                items: bottomItems,
                index: nav.bottomSlot,
                onTap: nav.setBottomTab,
              ),
      ),
    );
  }
}
