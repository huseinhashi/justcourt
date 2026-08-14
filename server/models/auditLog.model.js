import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

// Insert-only, by design - no controller/route anywhere should ever
// update or delete a row here. That guarantee is what makes this an
// actual audit trail rather than just another table.
const AuditLog = sequelize.define(
  "AuditLog",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    actor_id: { type: DataTypes.INTEGER, allowNull: false },
    action: { type: DataTypes.STRING, allowNull: false },
    entity: { type: DataTypes.STRING, allowNull: false },
  },
  {
    timestamps: true,
    updatedAt: false, // a log line never gets "updated"
    tableName: "audit_logs",
  }
);

export default AuditLog;
