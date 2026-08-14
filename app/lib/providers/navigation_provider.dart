import 'package:flutter/material.dart';

import '../core/app_nav.dart';

class NavigationProvider with ChangeNotifier {
  AppRole _role = AppRole.citizen;
  String _currentId = 'cases';

  AppRole get role => _role;
  String get currentId => _currentId;

  int get currentIndex => AppNavRegistry.indexOfId(_role, _currentId);

  void setRole(AppRole role) {
    if (_role == role) return;
    _role = role;
    _currentId = 'cases';
    notifyListeners();
  }

  void goToId(String id) {
    if (!AppNavRegistry.pageIdsForRole(_role).contains(id)) return;
    _currentId = id;
    notifyListeners();
  }

  void setBottomTab(int slot) {
    final tabs = AppNavRegistry.bottomItemsForRole(_role);
    if (slot < 0 || slot >= tabs.length) return;
    goToId(tabs[slot].id);
  }

  int get bottomSlot => AppNavRegistry.bottomSlotForIndex(_role, currentIndex);

  void clear() {
    _role = AppRole.citizen;
    _currentId = 'cases';
    notifyListeners();
  }
}
