// Shared option lists for forms (mirrors client/src/lib/enums.js).
// Stored values are Somali.

const courtLocations = <String>[
  'Muqdisho, Banaadir',
  'Afgooye, Shabeellaha Hoose',
  'Marka, Shabeellaha Hoose',
  'Jowhar, Shabeellaha Dhexe',
  'Beledweyne, Hiiraan',
  'Baydhabo, Koonfur Galbeed',
  'Kismaayo, Jubaland',
  'Garbahaarey, Jubaland',
  'Dhuusamareeb, Galmudug',
  'Gaalkacyo, Mudug',
  'Garoowe, Puntland',
  'Boosaaso, Bari',
  'Hargeysa, Somaliland',
  'Berbera, Somaliland',
  'Boorama, Awdal',
];

const courtTypes = <String>[
  'Maxkamadda Sare',
  'Maxkamadda Racfaanka',
  'Maxkamadda Gobolka',
  'Maxkamadda Degmada',
  'Maxkamad Gaar ah',
];

const serviceTypes = <String>[
  'Xaqiijinta Dukumentiga',
  'Dhaar (Affidavit)',
  'Xaqiijinta Walaalaha',
  'Ansixin Sharci',
  'Notarization',
  'Xaqiijinta Shahaadada Guurka',
  'Xaqiijinta Awoodda Qareenka',
];

const civilCaseTitles = <String>[
  'Khilaaf xuduud dhul',
  'Dacwad kirada aan la bixin',
  'Jebinta heshiiska',
  'Khilaaf dhaxal',
  'Sheegashada lahaanshaha hantida',
  'Dacwad quudinta qoyska',
  'Khilaaf shuraako ganacsi',
];

const criminalCaseTitles = <String>[
  'Cabasho xatooyo',
  'Cabasho weerar',
  'Cabasho khiyaano',
  'Cabasho dhaca',
  'Cabasho rabshad qoys',
  'Dembi la xiriira taraafikada',
];

/// Roles allowed to use the Flutter mobile app.
const appRoles = <String>{'citizen', 'lawyer', 'police'};

bool isAppRole(String? role) => role != null && appRoles.contains(role);
