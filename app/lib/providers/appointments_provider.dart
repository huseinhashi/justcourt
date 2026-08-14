import 'package:dio/dio.dart';
import 'package:flutter/material.dart';

import '../core/api_client.dart';
import '../models/court_models.dart';

class CourtServiceItem {
  final int id;
  final String name;
  final String? description;
  final double price;
  final int durationMin;

  const CourtServiceItem({
    required this.id,
    required this.name,
    this.description,
    required this.price,
    required this.durationMin,
  });

  factory CourtServiceItem.fromJson(Map<String, dynamic> json) =>
      CourtServiceItem(
        id: int.tryParse('${json['id']}') ?? 0,
        name: (json['name'] ?? '').toString(),
        description: json['description']?.toString(),
        price: double.tryParse('${json['price']}') ?? 0,
        durationMin: int.tryParse('${json['duration_min'] ?? 60}') ?? 60,
      );
}

class AppointmentsProvider with ChangeNotifier {
  final _dio = ApiClient.dio;

  List<CourtAppointment> _items = [];
  List<CourtAppointment> get items => _items;

  List<CourtServiceItem> _services = [];
  List<CourtServiceItem> get services => _services;

  List<String> _slots = [];
  List<String> get slots => _slots;

  bool _loading = false;
  bool get loading => _loading;

  String? _error;
  String? get error => _error;

  Future<void> loadMine() async {
    _loading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _dio.get('/appointments/mine');
      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        _error = ApiClient.failureMessage(data);
        _items = [];
      } else {
        final raw = data['data'];
        final list = raw is List ? raw : const [];
        _items = list
            .whereType<Map>()
            .map(
              (j) => CourtAppointment.fromJson(Map<String, dynamic>.from(j)),
            )
            .toList();
      }
    } catch (e) {
      _error = 'Connection error';
      debugPrint('appointments loadMine: $e');
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<String?> loadServices(int courtId) async {
    try {
      final response = await _dio.get('/courts/$courtId/services');
      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        _services = [];
        notifyListeners();
        return ApiClient.failureMessage(data);
      }
      final raw = data['data'];
      final list = raw is List ? raw : const [];
      _services = list
          .whereType<Map>()
          .map((j) => CourtServiceItem.fromJson(Map<String, dynamic>.from(j)))
          .toList();
      notifyListeners();
      return null;
    } catch (e) {
      debugPrint('loadServices: $e');
      return 'Connection error';
    }
  }

  Future<String?> loadSlots({
    required int courtId,
    required String date,
    required int serviceId,
  }) async {
    try {
      final response = await _dio.get(
        '/courts/$courtId/slots',
        queryParameters: {
          'date': date,
          'kind': 'service',
          'service_id': serviceId,
        },
      );
      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        _slots = [];
        notifyListeners();
        return ApiClient.failureMessage(data);
      }
      final payload = data['data'];
      final raw = payload is Map ? payload['slots'] : null;
      _slots = raw is List ? raw.map((e) => e.toString()).toList() : [];
      notifyListeners();
      return null;
    } catch (e) {
      debugPrint('loadSlots: $e');
      return 'Connection error';
    }
  }

  Future<String?> checkout({
    required int courtId,
    required int serviceId,
    required String date,
    required String time,
    required String phone,
    String? notes,
  }) async {
    try {
      final response = await _dio.post(
        '/appointments/checkout',
        data: {
          'court_id': courtId,
          'service_id': serviceId,
          'date': date,
          'time': time,
          'phone': phone,
          if (notes != null && notes.isNotEmpty) 'notes': notes,
        },
        options: Options(receiveTimeout: const Duration(seconds: 70)),
      );
      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        return ApiClient.failureMessage(data, fallback: 'Payment failed');
      }
      await loadMine();
      return null;
    } catch (e) {
      debugPrint('checkout: $e');
      return 'Connection error';
    }
  }

  void clearSlots() {
    _slots = [];
    notifyListeners();
  }

  void clear() {
    _items = [];
    _services = [];
    _slots = [];
    _error = null;
    notifyListeners();
  }
}
