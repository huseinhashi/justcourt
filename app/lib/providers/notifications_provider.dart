import 'package:flutter/material.dart';

import '../core/api_client.dart';
import '../models/court_models.dart';

class NotificationsProvider with ChangeNotifier {
  final _dio = ApiClient.dio;

  List<AppNotification> _items = [];
  List<AppNotification> get items => _items;

  bool _loading = false;
  bool get loading => _loading;

  int get unreadCount => _items.where((n) => !n.isRead).length;

  Future<void> load() async {
    _loading = true;
    notifyListeners();

    try {
      final response = await _dio.get('/notifications');
      final data = ApiClient.mapOf(response);
      if (data['success'] == true) {
        final raw = data['data'];
        final list = raw is List ? raw : const [];
        _items = list
            .whereType<Map>()
            .map(
              (j) => AppNotification.fromJson(Map<String, dynamic>.from(j)),
            )
            .toList();
      }
    } catch (e) {
      debugPrint('notifications load: $e');
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<void> markRead(int id) async {
    try {
      await _dio.put('/notifications/$id/read');
      final idx = _items.indexWhere((n) => n.id == id);
      if (idx >= 0) {
        final n = _items[idx];
        _items[idx] = AppNotification(
          id: n.id,
          message: n.message,
          type: n.type,
          isRead: true,
          createdAt: n.createdAt,
        );
        notifyListeners();
      }
    } catch (e) {
      debugPrint('markRead: $e');
    }
  }

  Future<void> markAllRead() async {
    try {
      await _dio.put('/notifications/read-all');
      _items = _items
          .map(
            (n) => AppNotification(
              id: n.id,
              message: n.message,
              type: n.type,
              isRead: true,
              createdAt: n.createdAt,
            ),
          )
          .toList();
      notifyListeners();
    } catch (e) {
      debugPrint('markAllRead: $e');
    }
  }

  void clear() {
    _items = [];
    notifyListeners();
  }
}
