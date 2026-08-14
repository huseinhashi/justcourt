import 'package:flutter/material.dart';

import '../core/api_client.dart';

class LawyerOption {
  final int id;
  final String fullName;
  final String? firmName;
  final String? barNumber;

  const LawyerOption({
    required this.id,
    required this.fullName,
    this.firmName,
    this.barNumber,
  });

  String get label {
    final firm = firmName != null && firmName!.isNotEmpty ? ' — $firmName' : '';
    return '$fullName$firm';
  }

  factory LawyerOption.fromJson(Map<String, dynamic> json) => LawyerOption(
        id: json['id'] is int
            ? json['id'] as int
            : int.tryParse('${json['id']}') ?? 0,
        fullName: (json['full_name'] ?? '').toString(),
        firmName: json['firm_name']?.toString(),
        barNumber: json['bar_number']?.toString(),
      );
}

class LawyersProvider with ChangeNotifier {
  final _dio = ApiClient.dio;

  List<LawyerOption> _items = [];
  List<LawyerOption> get items => _items;

  bool _loading = false;
  bool get loading => _loading;

  Future<void> loadApproved() async {
    if (_items.isNotEmpty) return;
    _loading = true;
    notifyListeners();
    try {
      final response = await _dio.get('/users/lawyers/approved');
      final data = ApiClient.mapOf(response);
      if (data['success'] == true) {
        final raw = data['data'];
        final list = raw is List ? raw : const [];
        _items = list
            .whereType<Map>()
            .map((j) => LawyerOption.fromJson(Map<String, dynamic>.from(j)))
            .toList();
      }
    } catch (e) {
      debugPrint('loadApproved lawyers: $e');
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
