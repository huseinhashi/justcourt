import 'package:dio/dio.dart';
import 'package:flutter/material.dart';

import '../core/api_client.dart';
import '../core/app_nav.dart';
import '../core/enums.dart';
import '../core/storage_service.dart';
import '../models/court_user.dart';

class AuthProvider with ChangeNotifier {
  final StorageService _storage = StorageService();
  final _dio = ApiClient.dio;

  CourtUser? _user;
  CourtUser? get user => _user;

  bool _isInitializing = true;
  bool get isInitializing => _isInitializing;

  bool get isAuthenticated => _user != null;
  bool get isCitizen => _user?.isCitizen ?? false;
  bool get isLawyer => _user?.isLawyer ?? false;
  bool get isPolice => _user?.isPolice ?? false;
  bool get isLawyerPending => _user?.isLawyerPending ?? false;
  bool get canFileOrRequest => _user?.canFileOrRequest ?? false;

  int? get userId => _user?.id;
  String? get token => _user?.token;
  String? get role => _user?.role;

  String get homeRoute => AppNavRegistry.shellRoute;

  static const webPortalMessage =
      'This account uses the web portal. Please sign in on the website.';

  void _syncApiToken() {
    ApiClient.authToken = _user?.token;
  }

  Future<void> initializeAuth() async {
    _isInitializing = true;
    notifyListeners();

    try {
      final session = await _storage.loadSession();
      if (session == null) {
        _user = null;
        _syncApiToken();
        return;
      }

      final token = session['token'] as String;
      final cached = Map<String, dynamic>.from(session['user'] as Map);
      _user = CourtUser.fromJson(cached, token: token);
      _syncApiToken();

      if (!isAppRole(_user!.role)) {
        await _clearLocal();
        return;
      }

      final ok = await refreshUser();
      if (!ok || _user == null || !isAppRole(_user!.role)) {
        await _clearLocal();
      }
    } catch (_) {
      await _clearLocal();
    } finally {
      _isInitializing = false;
      notifyListeners();
    }
  }

  Future<bool> refreshUser() async {
    try {
      final response = await _dio.get('/users/me');
      final data = ApiClient.mapOf(response);
      if (data['success'] != true) return false;

      final payload = Map<String, dynamic>.from(data['data'] ?? {});
      final token = _user?.token ?? ApiClient.authToken ?? '';
      _user = CourtUser.fromJson(payload, token: token);
      _syncApiToken();
      await _persistUser(_user!);
      notifyListeners();
      return true;
    } catch (e) {
      debugPrint('refreshUser error: $e');
      return false;
    }
  }

  Future<String?> login(String email, String password) async {
    try {
      final response = await _dio.post(
        '/auth/login',
        data: {'email': email, 'password': password},
      );

      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        return ApiClient.failureMessage(data, fallback: 'Login failed');
      }

      return await _acceptAuthPayload(data);
    } catch (e) {
      debugPrint('login error: $e');
      return 'Connection error. Check your server.';
    }
  }

  Future<String?> registerCitizen({
    required String fullName,
    required String email,
    required String password,
    String? phone,
  }) async {
    try {
      final response = await _dio.post(
        '/auth/register-citizen',
        data: {
          'full_name': fullName,
          'email': email,
          'password': password,
          if (phone != null && phone.isNotEmpty) 'phone': phone,
        },
      );

      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        return ApiClient.failureMessage(data, fallback: 'Registration failed');
      }

      return await _acceptAuthPayload(data);
    } catch (e) {
      debugPrint('registerCitizen error: $e');
      return 'Connection error. Check your server.';
    }
  }

  Future<String?> registerLawyer({
    required String fullName,
    required String email,
    required String password,
    required String barNumber,
    String? phone,
    List<MultipartFile> files = const [],
  }) async {
    try {
      final map = <String, dynamic>{
        'full_name': fullName,
        'email': email,
        'password': password,
        'bar_number': barNumber,
        if (phone != null && phone.isNotEmpty) 'phone': phone,
      };
      if (files.isNotEmpty) {
        map['files'] = files;
      }

      final response = await _dio.post(
        '/auth/register-lawyer',
        data: FormData.fromMap(map),
      );

      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        return ApiClient.failureMessage(data, fallback: 'Registration failed');
      }

      return await _acceptAuthPayload(data);
    } catch (e) {
      debugPrint('registerLawyer error: $e');
      return 'Connection error. Check your server.';
    }
  }

  /// Returns error message, or null on success. Rejects non-app roles.
  Future<String?> _acceptAuthPayload(Map<String, dynamic> data) async {
    final payload = Map<String, dynamic>.from(data['data'] ?? {});
    final token = payload['token']?.toString() ?? '';
    final userMap = payload['user'] is Map
        ? Map<String, dynamic>.from(payload['user'] as Map)
        : payload;

    if (token.isEmpty) return 'Login failed: missing token';

    final next = CourtUser.fromJson(userMap, token: token);
    if (!isAppRole(next.role)) {
      return webPortalMessage;
    }

    _user = next;
    _syncApiToken();
    await _persistUser(next);
    notifyListeners();
    return null;
  }

  Future<String?> updateProfile({
    String? fullName,
    String? email,
    String? phone,
  }) async {
    if (_user == null) return 'Not logged in';

    try {
      final body = <String, dynamic>{};
      if (fullName != null) body['full_name'] = fullName;
      if (email != null) body['email'] = email;
      if (phone != null) body['phone'] = phone;

      final response = await _dio.put('/users/me', data: body);

      final data = ApiClient.mapOf(response);
      if (data['success'] != true) {
        return ApiClient.failureMessage(data, fallback: 'Update failed');
      }

      await refreshUser();
      return null;
    } catch (e) {
      debugPrint('updateProfile error: $e');
      return 'Connection error. Check your server.';
    }
  }

  Future<void> logoutInternal() async {
    await _clearLocal();
    notifyListeners();
  }

  Future<void> _clearLocal() async {
    await _storage.clearSession();
    _user = null;
    _syncApiToken();
  }

  Future<void> _persistUser(CourtUser user) async {
    await _storage.saveSession(token: user.token, user: user.toJson());
  }

  void clear() {
    _user = null;
    _syncApiToken();
    notifyListeners();
  }
}
