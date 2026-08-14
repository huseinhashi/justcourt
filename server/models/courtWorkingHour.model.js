import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const CourtWorkingHour = sequelize.define(
  "CourtWorkingHour",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    court_id: { type: DataTypes.INTEGER, allowNull: false },
    day_of_week: { type: DataTypes.INTEGER, allowNull: false },
    start_time: { type: DataTypes.TIME, allowNull: false },
    end_time: { type: DataTypes.TIME, allowNull: false },
    is_working: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  {
    timestamps: true,
    tableName: "court_working_hours",
    indexes: [{ unique: true, fields: ["court_id", "day_of_week"] }],
  }
);

export default CourtWorkingHour;
