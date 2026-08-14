class CourtCase {
  final int id;
  final String caseNumber;
  final String caseType;
  final String title;
  final String? description;
  final String status;
  final int? courtId;
  final String? courtName;
  final int? lawyerId;
  final String? lawyerName;
  final String? judgeName;
  final String? filerName;
  final List<CaseParty> parties;
  final List<CaseDocument> documents;
  final List<CaseHearing> hearings;
  final List<CaseSummons> summons;

  const CourtCase({
    required this.id,
    required this.caseNumber,
    required this.caseType,
    required this.title,
    this.description,
    required this.status,
    this.courtId,
    this.courtName,
    this.lawyerId,
    this.lawyerName,
    this.judgeName,
    this.filerName,
    this.parties = const [],
    this.documents = const [],
    this.hearings = const [],
    this.summons = const [],
  });

  String get statusLabel => status.replaceAll('_', ' ');
  String get typeLabel => caseType.replaceAll('_', ' ');
  bool get hasLawyer => lawyerId != null || (lawyerName != null && lawyerName!.isNotEmpty);
  bool get canChangeLawyer =>
      !const {'closed', 'rejected', 'judgment'}.contains(status);

  factory CourtCase.fromJson(Map<String, dynamic> json) {
    final court = json['Court'] ?? json['court'];
    final lawyer = json['lawyer'] ?? json['Lawyer'];
    final judge = json['judge'] ?? json['Judge'];
    final filer = json['filer'] ?? json['Filer'];
    return CourtCase(
      id: _asInt(json['id']),
      caseNumber: (json['case_number'] ?? '').toString(),
      caseType: (json['case_type'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      description: json['description']?.toString(),
      status: (json['status'] ?? '').toString(),
      courtId: _asIntOrNull(json['court_id']),
      courtName: court is Map ? court['name']?.toString() : null,
      lawyerId: _asIntOrNull(
        lawyer is Map ? lawyer['id'] : json['lawyer_id'],
      ),
      lawyerName: lawyer is Map ? lawyer['full_name']?.toString() : null,
      judgeName: judge is Map ? judge['full_name']?.toString() : null,
      filerName: filer is Map ? filer['full_name']?.toString() : null,
      parties: _list(json['CaseParties'] ?? json['parties'])
          .map(CaseParty.fromJson)
          .toList(),
      documents: _list(
        json['CaseDocuments'] ?? json['Documents'] ?? json['documents'],
      ).map(CaseDocument.fromJson).toList(),
      hearings: _list(json['Hearings'] ?? json['hearings'])
          .map(CaseHearing.fromJson)
          .toList(),
      summons: _list(json['Summons'] ?? json['summons'])
          .map(CaseSummons.fromJson)
          .toList(),
    );
  }

  static List<Map<String, dynamic>> _list(dynamic raw) {
    if (raw is! List) return const [];
    return raw
        .whereType<Map>()
        .map((e) => Map<String, dynamic>.from(e))
        .toList();
  }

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

class CaseParty {
  final int id;
  final String role;
  final String name;

  const CaseParty({required this.id, required this.role, required this.name});

  factory CaseParty.fromJson(Map<String, dynamic> json) => CaseParty(
        id: CourtCase._asInt(json['id']),
        role: (json['role'] ?? '').toString(),
        name: (json['name'] ?? '').toString(),
      );

  String get roleLabel {
    switch (role) {
      case 'plaintiff':
        return 'Plaintiff';
      case 'defendant':
        return 'Defendant';
      case 'accused':
        return 'Accused';
      case 'complainant':
        return 'Complainant';
      case 'counsel':
        return 'Counsel';
      case 'witness':
        return 'Witness';
      default:
        return role.replaceAll('_', ' ');
    }
  }
}

class CaseDocument {
  final int id;
  final String? path;
  final String? originalName;

  const CaseDocument({required this.id, this.path, this.originalName});

  factory CaseDocument.fromJson(Map<String, dynamic> json) => CaseDocument(
        id: CourtCase._asInt(json['id']),
        path: json['path']?.toString(),
        originalName:
            (json['name'] ?? json['original_name'] ?? json['filename'])
                ?.toString(),
      );
}

class CaseHearing {
  final int id;
  final String? date;
  final String? time;
  final String status;
  final String? outcome;

  const CaseHearing({
    required this.id,
    this.date,
    this.time,
    required this.status,
    this.outcome,
  });

  factory CaseHearing.fromJson(Map<String, dynamic> json) => CaseHearing(
        id: CourtCase._asInt(json['id']),
        date: json['date']?.toString(),
        time: json['time']?.toString(),
        status: (json['status'] ?? '').toString(),
        outcome: json['outcome']?.toString(),
      );
}

class CaseSummons {
  final int id;
  final String status;

  const CaseSummons({required this.id, required this.status});

  factory CaseSummons.fromJson(Map<String, dynamic> json) => CaseSummons(
        id: CourtCase._asInt(json['id']),
        status: (json['status'] ?? '').toString(),
      );
}

class CourtOption {
  final int id;
  final String name;
  final String? location;

  const CourtOption({required this.id, required this.name, this.location});

  String get label =>
      location == null || location!.isEmpty ? name : '$name — $location';

  factory CourtOption.fromJson(Map<String, dynamic> json) => CourtOption(
        id: CourtCase._asInt(json['id']),
        name: (json['name'] ?? '').toString(),
        location: json['location']?.toString(),
      );
}

class CourtAppointment {
  final int id;
  final String type;
  final String status;
  final String? notes;
  final String? courtName;
  final String? date;
  final String? time;
  final double? amount;

  const CourtAppointment({
    required this.id,
    required this.type,
    required this.status,
    this.notes,
    this.courtName,
    this.date,
    this.time,
    this.amount,
  });

  factory CourtAppointment.fromJson(Map<String, dynamic> json) {
    final court = json['Court'] ?? json['court'];
    final payment = json['Payment'] ?? json['payment'];
    final svc = json['CourtService'] ?? json['courtService'];
    return CourtAppointment(
      id: CourtCase._asInt(json['id']),
      type: (json['type'] ?? (svc is Map ? svc['name'] : '') ?? '').toString(),
      status: (json['status'] ?? '').toString(),
      notes: json['notes']?.toString(),
      courtName: court is Map ? court['name']?.toString() : null,
      date: json['date']?.toString(),
      time: json['time']?.toString(),
      amount: payment is Map
          ? double.tryParse('${payment['amount']}')
          : null,
    );
  }
}

class AppNotification {
  final int id;
  final String message;
  final String? type;
  final bool isRead;
  final String? createdAt;

  const AppNotification({
    required this.id,
    required this.message,
    this.type,
    required this.isRead,
    this.createdAt,
  });

  factory AppNotification.fromJson(Map<String, dynamic> json) =>
      AppNotification(
        id: CourtCase._asInt(json['id']),
        message: (json['message'] ?? '').toString(),
        type: json['type']?.toString(),
        isRead: json['is_read'] == true || json['is_read'] == 1,
        createdAt: json['createdAt']?.toString() ?? json['created_at']?.toString(),
      );
}
