import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const Case = sequelize.define(
  "Case",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    case_number: { type: DataTypes.STRING, allowNull: false, unique: true },
    case_type: {
      type: DataTypes.ENUM("civil", "criminal"),
      allowNull: false,
    },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    // "rejected" sits outside the normal forward-moving lifecycle -
    // it's a dead end a case can hit right after "submitted"
    status: {
      type: DataTypes.ENUM(
        "submitted",
        "approved",
        "rejected",
        "summons_issued",
        "hearing_scheduled",
        "in_progress",
        "judgment",
        "closed"
      ),
      defaultValue: "submitted",
    },
    court_id: { type: DataTypes.INTEGER, allowNull: false },
    judge_id: { type: DataTypes.INTEGER, allowNull: true },
    filed_by: { type: DataTypes.INTEGER, allowNull: false },
    lawyer_id: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    timestamps: true,
    tableName: "cases",
  }
);

export default Case;
