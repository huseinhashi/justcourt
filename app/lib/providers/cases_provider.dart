import 'package:dio/dio.dart';
import 'package:flutter/material.dart';

import '../core/api_client.dart';
import '../models/court_models.dart';

class CasesProvider with ChangeNotifier {
  final _dio = ApiClient.dio;

  List<CourtCase> _items = [];
  List<CourtCase> get items => _items;

  CourtCase? _detail;
  CourtCase? get detail => _detail;

  bool _loading = false;
  bool get loading => _loading;

  String? _error;
  String? get error => _error;

  Future<void> loadMine() async {
    _loading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _dio.get('/cases/mine');
      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        _error = ApiClient.failureMessage(data, fallback: 'Failed to load cases');
        _items = [];
      } else {
        final raw = data['data'];
        final list = raw is List ? raw : const [];
        _items = list
            .whereType<Map>()
            .map((j) => CourtCase.fromJson(Map<String, dynamic>.from(j)))
            .toList();
      }
    } catch (e) {
      _error = 'Connection error';
      _items = [];
      debugPrint('loadMine error: $e');
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<String?> loadDetail(int id) async {
    _loading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _dio.get('/cases/$id');
      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        _error = ApiClient.failureMessage(data, fallback: 'Case not found');
        _detail = null;
        return _error;
      }
      _detail = CourtCase.fromJson(
        Map<String, dynamic>.from(data['data'] ?? {}),
      );
      return null;
    } catch (e) {
      _error = 'Connection error';
      _detail = null;
      debugPrint('loadDetail error: $e');
      return _error;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  Future<String?> fileCase({
    required String title,
    required String description,
    required int courtId,
    String? defendantName,
    String? defendantPhone,
    int? clientId,
    List<MultipartFile> documents = const [],
  }) async {
    try {
      final map = <String, dynamic>{
        'case_type': 'civil',
        'title': title,
        'description': description,
        'court_id': courtId.toString(),
        if (defendantName != null && defendantName.isNotEmpty)
          'defendant_name': defendantName,
        if (defendantPhone != null && defendantPhone.isNotEmpty)
          'defendant_phone': defendantPhone,
        if (clientId != null) 'client_id': clientId.toString(),
      };
      if (documents.isNotEmpty) {
        map['documents'] = documents;
      }

      final response = await _dio.post(
        '/cases/file',
        data: FormData.fromMap(map),
      );
      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        return ApiClient.failureMessage(data, fallback: 'Filing failed');
      }
      await loadMine();
      return null;
    } catch (e) {
      debugPrint('fileCase error: $e');
      return 'Connection error';
    }
  }

  Future<String?> registerCase({
    required String title,
    required String description,
    String? accusedName,
    String? complainantName,
    List<MultipartFile> documents = const [],
  }) async {
    try {
      final map = <String, dynamic>{
        'case_type': 'criminal',
        'title': title,
        'description': description,
        if (accusedName != null && accusedName.isNotEmpty)
          'accused_name': accusedName,
        if (complainantName != null && complainantName.isNotEmpty)
          'complainant_name': complainantName,
      };
      if (documents.isNotEmpty) {
        map['documents'] = documents;
      }

      final response = await _dio.post(
        '/cases/register',
        data: FormData.fromMap(map),
      );
      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        return ApiClient.failureMessage(data, fallback: 'Registration failed');
      }
      await loadMine();
      return null;
    } catch (e) {
      debugPrint('registerCase error: $e');
      return 'Connection error';
    }
  }

  Future<String?> attachLawyer(int caseId, int lawyerId) async {
    try {
      final response = await _dio.put(
        '/cases/$caseId/lawyer',
        data: {'lawyer_id': lawyerId},
      );
      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        return ApiClient.failureMessage(data, fallback: 'Could not attach lawyer');
      }
      await loadDetail(caseId);
      return null;
    } catch (e) {
      debugPrint('attachLawyer error: $e');
      return 'Connection error';
    }
  }

  void clear() {
    _items = [];
    _detail = null;
    _error = null;
    _loading = false;
    notifyListeners();
  }
}
