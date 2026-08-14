class CourtUser {
  final int id;
  final String fullName;
  final String email;
  final String? phone;
  final String role;
  final String token;
  final int? courtId;
  final int? stationId;
  final String? firmName;
  final String? barNumber;
  final String? approvalStatus;
  final String? courtName;
  final String? stationName;

  const CourtUser({
    required this.id,
    required this.fullName,
    required this.email,
    this.phone,
    required this.role,
    required this.token,
    this.courtId,
    this.stationId,
    this.firmName,
    this.barNumber,
    this.approvalStatus,
    this.courtName,
    this.stationName,
  });

  bool get isCitizen => role == 'citizen';
  bool get isLawyer => role == 'lawyer';
  bool get isPolice => role == 'police';
  bool get isLawyerPending =>
      isLawyer && (approvalStatus ?? 'pending') != 'approved';
  bool get canFileOrRequest =>
      isCitizen || (isLawyer && !isLawyerPending) || isPolice;

  String get name => fullName;

  factory CourtUser.fromJson(Map<String, dynamic> json, {String? token}) {
    return CourtUser(
      id: _asInt(json['id'] ?? json['user_id']),
      fullName: (json['full_name'] ?? json['name'] ?? '').toString(),
      email: (json['email'] ?? '').toString(),
      phone: json['phone']?.toString(),
      role: (json['role'] ?? '').toString(),
      token: (token ?? json['token'] ?? '').toString(),
      courtId: _asIntOrNull(json['court_id']),
      stationId: _asIntOrNull(json['station_id']),
      firmName: json['firm_name']?.toString(),
      barNumber: json['bar_number']?.toString(),
      approvalStatus: json['approval_status']?.toString(),
      courtName: json['court_name']?.toString() ??
          (json['Court'] is Map ? (json['Court'] as Map)['name']?.toString() : null),
      stationName: json['station_name']?.toString() ??
          (json['PoliceStation'] is Map
              ? (json['PoliceStation'] as Map)['name']?.toString()
              : null),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'full_name': fullName,
        'email': email,
        'phone': phone,
        'role': role,
        'court_id': courtId,
        'station_id': stationId,
        'firm_name': firmName,
        'bar_number': barNumber,
        'approval_status': approvalStatus,
        'court_name': courtName,
        'station_name': stationName,
      };

  static int _asInt(dynamic v) {
    if (v is int) return v;
    return int.tryParse('$v') ?? 0;
  }

  static int? _asIntOrNull(dynamic v) {
    if (v == null) return null;
    if (v is int) return v;
    return int.tryParse('$v');
  }
}
