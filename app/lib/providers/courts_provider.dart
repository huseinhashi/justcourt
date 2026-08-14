import 'package:flutter/material.dart';

import '../core/api_client.dart';
import '../models/court_models.dart';

class CourtsProvider with ChangeNotifier {
  final _dio = ApiClient.dio;

  List<CourtOption> _items = [];
  List<CourtOption> get items => _items;

  bool _loading = false;
  bool get loading => _loading;

  Future<void> load() async {
    if (_items.isNotEmpty) return;
    _loading = true;
    notifyListeners();

    try {
      final response = await _dio.get('/courts');
      final data = ApiClient.mapOf(response);
      if (data['success'] == true) {
        final raw = data['data'];
        final list = raw is List ? raw : const [];
        _items = list
            .whereType<Map>()
            .map((j) => CourtOption.fromJson(Map<String, dynamic>.from(j)))
            .toList();
      }
    } catch (e) {
      debugPrint('CourtsProvider.load error: $e');
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<void> reload() async {
    _items = [];
    await load();
  }

  void clear() {
    _items = [];
    notifyListeners();
  }
}
