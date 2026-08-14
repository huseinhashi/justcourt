import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const CourtClosure = sequelize.define(
  "CourtClosure",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    court_id: { type: DataTypes.INTEGER, allowNull: false },
    off_date: { type: DataTypes.DATEONLY, allowNull: false },
    start_time: { type: DataTypes.TIME, allowNull: true },
    end_time: { type: DataTypes.TIME, allowNull: true },
    reason: { type: DataTypes.STRING, allowNull: true },
  },
  {
    timestamps: true,
    tableName: "court_closures",
  }
);

export default CourtClosure;
