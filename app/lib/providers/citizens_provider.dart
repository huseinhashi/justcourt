import 'package:flutter/material.dart';

import '../core/api_client.dart';

class CitizenOption {
  final int id;
  final String fullName;
  final String? email;

  const CitizenOption({
    required this.id,
    required this.fullName,
    this.email,
  });

  String get label {
    final mail = email != null && email!.isNotEmpty ? ' — $email' : '';
    return '$fullName$mail';
  }

  factory CitizenOption.fromJson(Map<String, dynamic> json) => CitizenOption(
        id: json['id'] is int
            ? json['id'] as int
            : int.tryParse('${json['id']}') ?? 0,
        fullName: (json['full_name'] ?? '').toString(),
        email: json['email']?.toString(),
      );
}

class CitizensProvider with ChangeNotifier {
  final _dio = ApiClient.dio;

  List<CitizenOption> _items = [];
  List<CitizenOption> get items => _items;

  bool _loading = false;
  bool get loading => _loading;

  Future<void> load() async {
    if (_items.isNotEmpty) return;
    _loading = true;
    notifyListeners();
    try {
      final response = await _dio.get('/users/citizens');
      final data = ApiClient.mapOf(response);
      if (data['success'] == true) {
        final raw = data['data'];
        final list = raw is List ? raw : const [];
        _items = list
            .whereType<Map>()
            .map((j) => CitizenOption.fromJson(Map<String, dynamic>.from(j)))
            .toList();
      }
    } catch (e) {
      debugPrint('load citizens: $e');
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  void clear() {
    _items = [];
    notifyListeners();
  }
}
