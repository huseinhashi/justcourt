import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

/// Court API configuration — points at the Node Express `/api/v1` API.
class ApiConfig {
  /// Android emulator → host machine. Desktop / iOS simulator → localhost.
  static const bool useAndroidEmulator = false;

  static const String _host = useAndroidEmulator
      ? 'http://10.0.2.2:5000'
      : 'http://localhost:5000';

  /// Base URL for all `/api/v1` calls (no trailing slash).
  static const String baseUrl = '$_host/api/v1';

  /// API origin (uploads live under `/uploads/...`, not under `/api/v1`).
  static const String origin = _host;

  /// Build full file URL from a DB-relative path (`uploads/…`).
  static String fileUrl(String? path) {
    if (path == null || path.trim().isEmpty) return '';
    final p = path.trim();
    if (p.startsWith('http://') || p.startsWith('https://')) return p;
    final clean = p.startsWith('/') ? p.substring(1) : p;
    return '$origin/$clean';
  }

  /// Alias used by shared [AppImage].
  static String imageUrl(String? path) => fileUrl(path);
}

/// Shared Dio client for the court API.
///
/// - Base URL from [ApiConfig]
/// - Auth via `Authorization: Bearer <jwt>` (matches React axios)
/// - JSON envelope `{ success, message?, data?, errors? }`
class ApiClient {
  ApiClient._();

  /// Updated by AuthProvider on login / logout / session restore.
  static String? authToken;

  static final Dio dio = _build();

  static Dio _build() {
    final client = Dio(
      BaseOptions(
        baseUrl: ApiConfig.baseUrl,
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 20),
        sendTimeout: const Duration(seconds: 30),
        headers: const {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        // Parse envelope on 4xx; only treat 5xx as Dio transport errors.
        validateStatus: (code) => code != null && code < 500,
      ),
    );

    client.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          final token = authToken;
          if (token != null && token.isNotEmpty) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          // Let Dio set multipart boundary; do not force JSON Content-Type.
          if (options.data is FormData) {
            options.headers.remove('Content-Type');
          }
          handler.next(options);
        },
      ),
    );

    if (kDebugMode) {
      client.interceptors.add(
        LogInterceptor(
          requestBody: true,
          responseBody: true,
          error: true,
        ),
      );
    }

    return client;
  }

  /// Decode JSON map from Dio response (body may already be parsed).
  static Map<String, dynamic> mapOf(Response response) {
    final data = response.data;
    if (data is Map<String, dynamic>) return data;
    if (data is Map) return Map<String, dynamic>.from(data);
    return <String, dynamic>{};
  }

  /// Prefer string `errors`, else first field error map entry, else `message`.
  static String failureMessage(
    Map<String, dynamic> data, {
    String fallback = 'Request failed',
  }) {
    final errors = data['errors'];

    // Court Zod middleware often returns a joined string.
    if (errors is String && errors.trim().isNotEmpty) {
      return errors.trim();
    }

    if (errors is Map && errors.isNotEmpty) {
      for (final entry in errors.entries) {
        final label = _fieldLabel(entry.key.toString());
        final value = entry.value;
        String detail = '';
        if (value is List && value.isNotEmpty) {
          detail = value.first?.toString().trim() ?? '';
        } else {
          detail = value?.toString().trim() ?? '';
        }
        if (detail.isNotEmpty) return '$label: $detail';
      }
    }

    if (errors is List && errors.isNotEmpty) {
      final first = errors.first;
      if (first is Map) {
        final msg = first['message']?.toString();
        if (msg != null && msg.isNotEmpty) return msg;
      }
      final asText = first?.toString().trim() ?? '';
      if (asText.isNotEmpty) return asText;
    }

    final message = data['message']?.toString().trim() ?? '';
    if (message.isNotEmpty) return message;
    return fallback;
  }

  static String _fieldLabel(String key) {
    final parts = key
        .trim()
        .split(RegExp(r'[_\s]+'))
        .where((p) => p.isNotEmpty)
        .map((p) => p[0].toUpperCase() + p.substring(1).toLowerCase())
        .toList();
    if (parts.isEmpty) return 'Field';
    return parts.join(' ');
  }
}
