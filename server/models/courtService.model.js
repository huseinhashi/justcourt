import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const CourtService = sequelize.define(
  "CourtService",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    court_id: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    duration_min: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 60 },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    timestamps: true,
    tableName: "court_services",
  }
);

export default CourtService;
