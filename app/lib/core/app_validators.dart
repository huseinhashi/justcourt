import 'package:flutter/services.dart';

/// Lightweight client-side field checks — catch obvious mistakes before the API.
///
/// Server remains the source of truth; on API failure prefer
/// [ApiClient.failureMessage] (first `errors` entry).
abstract final class AppValidators {
  static const int minPasswordLength = 6;
  static const int minPhoneLength = 7;
  static const int maxPhoneLength = 15;

  /// Letters (incl. unicode), spaces, hyphens, apostrophes — no digits/symbols.
  static final RegExp _namePattern = RegExp(
    r"^[\p{L}]+(?:[ '\-][\p{L}]+)*$",
    unicode: true,
  );

  static final RegExp _digitsOnly = RegExp(r'^\d+$');

  /// Phone fields: digits only while typing.
  static final List<TextInputFormatter> phoneFormatters = [
    FilteringTextInputFormatter.digitsOnly,
    LengthLimitingTextInputFormatter(maxPhoneLength),
  ];

  /// Person-name fields: letters, spaces, hyphens, apostrophes only.
  static final List<TextInputFormatter> nameFormatters = [
    FilteringTextInputFormatter.allow(RegExp(r"[\p{L} '\-]", unicode: true)),
  ];

  static String? required(String? value, {String label = 'This field'}) {
    if (value == null || value.trim().isEmpty) return '$label is required';
    return null;
  }

  static String? email(String? value, {bool required = true}) {
    final v = value?.trim() ?? '';
    if (v.isEmpty) return required ? 'Email is required' : null;
    final ok = RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(v);
    if (!ok) return 'Enter a valid email';
    return null;
  }

  static String? password(String? value, {bool required = true}) {
    final v = value ?? '';
    if (v.isEmpty) return required ? 'Password is required' : null;
    if (v.length < minPasswordLength) {
      return 'Password must be at least $minPasswordLength characters';
    }
    return null;
  }

  /// Digits only; length between [minPhoneLength] and [maxPhoneLength].
  static String? phone(String? value, {bool required = true}) {
    final v = (value ?? '').trim();
    if (v.isEmpty) return required ? 'Phone is required' : null;
    if (!_digitsOnly.hasMatch(v)) return 'Phone can only contain numbers';
    if (v.length < minPhoneLength || v.length > maxPhoneLength) {
      return 'Enter a valid phone number ($minPhoneLength–$maxPhoneLength digits)';
    }
    return null;
  }

  /// Full / person name: letters and spaces (hyphen/apostrophe allowed).
  static String? name(String? value, {bool required = true, String label = 'Name'}) {
    final v = value?.trim() ?? '';
    if (v.isEmpty) return required ? '$label is required' : null;
    if (v.length < 2) return 'Enter a valid $label';
    if (!_namePattern.hasMatch(v)) {
      return '$label can only contain letters';
    }
    return null;
  }

  static String? barNumber(String? value, {bool required = true}) {
    final v = value?.trim() ?? '';
    if (v.isEmpty) return required ? 'Bar number is required' : null;
    if (v.length < 2) return 'Enter a valid bar number';
    if (!RegExp(r'^[A-Za-z0-9\-_/]+$').hasMatch(v)) {
      return 'Bar number has invalid characters';
    }
    return null;
  }

  static String? minLength(
    String? value, {
    int min = 2,
    bool required = true,
    String label = 'This field',
  }) {
    final v = value?.trim() ?? '';
    if (v.isEmpty) return required ? '$label is required' : null;
    if (v.length < min) return '$label is too short';
    return null;
  }

  /// Returns the first non-null error, or null if all checks passed.
  static String? first(Iterable<String?> checks) {
    for (final c in checks) {
      if (c != null && c.isNotEmpty) return c;
    }
    return null;
  }
}
