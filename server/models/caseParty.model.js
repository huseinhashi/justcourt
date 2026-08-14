import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const CaseParty = sequelize.define(
  "CaseParty",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    case_id: { type: DataTypes.INTEGER, allowNull: false },
    role: {
      type: DataTypes.ENUM(
        "plaintiff",
        "defendant",
        "accused",
        "complainant",
        "witness",
        "counsel"
      ),
      allowNull: false,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    // Only set when this party is also a registered platform user
    // (the plaintiff, or a lawyer added as counsel). Defendants and
    // accused persons are recorded by name only - never forced to
    // have an account.
    user_id: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    timestamps: true,
    tableName: "case_parties",
  }
);

export default CaseParty;
