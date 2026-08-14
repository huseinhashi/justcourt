import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const Hearing = sequelize.define(
  "Hearing",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    case_id: { type: DataTypes.INTEGER, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    time: { type: DataTypes.STRING, allowNull: false },
    judge_id: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.ENUM("scheduled", "completed"),
      defaultValue: "scheduled",
    },
    // Filled in only once the hearing has actually happened
    outcome: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    timestamps: true,
    tableName: "hearings",
  }
);

export default Hearing;
