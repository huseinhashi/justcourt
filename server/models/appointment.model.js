import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const Appointment = sequelize.define(
  "Appointment",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    requested_by: { type: DataTypes.INTEGER, allowNull: false },
    court_id: { type: DataTypes.INTEGER, allowNull: false },
    service_id: { type: DataTypes.INTEGER, allowNull: true },
    payment_id: { type: DataTypes.INTEGER, allowNull: true },
    type: { type: DataTypes.STRING, allowNull: false },
    notes: { type: DataTypes.TEXT, allowNull: true },
    date: { type: DataTypes.DATEONLY, allowNull: true },
    time: { type: DataTypes.STRING, allowNull: true },
    duration_min: { type: DataTypes.INTEGER, allowNull: true },
    status: {
      type: DataTypes.ENUM("pending", "approved", "paid", "completed", "cancelled"),
      defaultValue: "paid",
    },
  },
  {
    timestamps: true,
    tableName: "appointments",
  }
);

export default Appointment;
