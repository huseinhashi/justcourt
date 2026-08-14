import sequelize from "../database/connection.js";

import User from "./user.model.js";
import Court from "./court.model.js";
import PoliceStation from "./policeStation.model.js";
import Case from "./case.model.js";
import CaseParty from "./caseParty.model.js";
import CaseDocument from "./caseDocument.model.js";
import Summons from "./summons.model.js";
import Hearing from "./hearing.model.js";
import Appointment from "./appointment.model.js";
import Notification from "./notification.model.js";
import AuditLog from "./auditLog.model.js";
import CourtService from "./courtService.model.js";
import CourtWorkingHour from "./courtWorkingHour.model.js";
import CourtClosure from "./courtClosure.model.js";
import Payment from "./payment.model.js";

// --- Court <-> Users assigned to it (judges, staff, admins, police) ---
Court.hasMany(User, { foreignKey: "court_id", onDelete: "SET NULL", onUpdate: "CASCADE" });
User.belongsTo(Court, { foreignKey: "court_id" });

// --- Court <-> Police Stations ---
Court.hasMany(PoliceStation, { foreignKey: "court_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
PoliceStation.belongsTo(Court, { foreignKey: "court_id" });

// --- Police Station <-> Officers ---
PoliceStation.hasMany(User, { foreignKey: "station_id", onDelete: "SET NULL", onUpdate: "CASCADE" });
User.belongsTo(PoliceStation, { foreignKey: "station_id" });

// --- Court <-> Cases ---
Court.hasMany(Case, { foreignKey: "court_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
Case.belongsTo(Court, { foreignKey: "court_id" });

// --- Judge <-> Cases assigned ---
User.hasMany(Case, { foreignKey: "judge_id", as: "judgedCases", onDelete: "SET NULL", onUpdate: "CASCADE" });
Case.belongsTo(User, { foreignKey: "judge_id", as: "judge" });

// --- Filer (citizen/lawyer/police) <-> Cases filed ---
User.hasMany(Case, { foreignKey: "filed_by", as: "filedCases", onDelete: "CASCADE", onUpdate: "CASCADE" });
Case.belongsTo(User, { foreignKey: "filed_by", as: "filer" });

// --- Lawyer <-> Cases represented ---
User.hasMany(Case, { foreignKey: "lawyer_id", as: "representedCases", onDelete: "SET NULL", onUpdate: "CASCADE" });
Case.belongsTo(User, { foreignKey: "lawyer_id", as: "lawyer" });

// --- Case <-> Parties ---
Case.hasMany(CaseParty, { foreignKey: "case_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
CaseParty.belongsTo(Case, { foreignKey: "case_id" });

// --- Case <-> Documents ---
Case.hasMany(CaseDocument, { foreignKey: "case_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
CaseDocument.belongsTo(Case, { foreignKey: "case_id" });

// --- Case <-> Summons ---
Case.hasMany(Summons, { foreignKey: "case_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
Summons.belongsTo(Case, { foreignKey: "case_id" });

// --- Case <-> Hearings ---
Case.hasMany(Hearing, { foreignKey: "case_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
Hearing.belongsTo(Case, { foreignKey: "case_id" });

// --- Judge <-> Hearings ---
User.hasMany(Hearing, { foreignKey: "judge_id", as: "hearingsToPreside", onDelete: "CASCADE", onUpdate: "CASCADE" });
Hearing.belongsTo(User, { foreignKey: "judge_id", as: "judge" });

// --- Court <-> Appointments ---
Court.hasMany(Appointment, { foreignKey: "court_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
Appointment.belongsTo(Court, { foreignKey: "court_id" });

// --- Requester <-> Appointments ---
User.hasMany(Appointment, {
  foreignKey: "requested_by",
  as: "serviceRequests",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});
Appointment.belongsTo(User, { foreignKey: "requested_by", as: "requester" });

Court.hasMany(CourtService, { foreignKey: "court_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
CourtService.belongsTo(Court, { foreignKey: "court_id" });

Court.hasMany(CourtWorkingHour, { foreignKey: "court_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
CourtWorkingHour.belongsTo(Court, { foreignKey: "court_id" });

Court.hasMany(CourtClosure, { foreignKey: "court_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
CourtClosure.belongsTo(Court, { foreignKey: "court_id" });

CourtService.hasMany(Appointment, { foreignKey: "service_id", onDelete: "SET NULL", onUpdate: "CASCADE" });
Appointment.belongsTo(CourtService, { foreignKey: "service_id" });

User.hasMany(Payment, { foreignKey: "user_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
Payment.belongsTo(User, { foreignKey: "user_id" });
Appointment.belongsTo(Payment, { foreignKey: "payment_id" });
Payment.hasOne(Appointment, { foreignKey: "payment_id" });

// --- User <-> Notifications ---
User.hasMany(Notification, { foreignKey: "user_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
Notification.belongsTo(User, { foreignKey: "user_id" });

// --- User <-> Audit Log entries ---
User.hasMany(AuditLog, { foreignKey: "actor_id", onDelete: "CASCADE", onUpdate: "CASCADE" });
AuditLog.belongsTo(User, { foreignKey: "actor_id" });

export {
  sequelize,
  User,
  Court,
  PoliceStation,
  Case,
  CaseParty,
  CaseDocument,
  Summons,
  Hearing,
  Appointment,
  Notification,
  AuditLog,
  CourtService,
  CourtWorkingHour,
  CourtClosure,
  Payment,
};
