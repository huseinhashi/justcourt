import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const PoliceStation = sequelize.define(
  "PoliceStation",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    court_id: { type: DataTypes.INTEGER, allowNull: false },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    timestamps: true,
    tableName: "police_stations",
  }
);

export default PoliceStation;
