import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const Court = sequelize.define(
  "Court",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    location: { type: DataTypes.STRING, allowNull: false },
    type: { type: DataTypes.STRING, allowNull: false },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    slot_capacity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  },
  {
    timestamps: true,
    tableName: "courts",
  }
);

export default Court;
