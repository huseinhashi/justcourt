import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const Payment = sequelize.define(
  "Payment",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    method: { type: DataTypes.ENUM("waafi"), allowNull: false, defaultValue: "waafi" },
    status: {
      type: DataTypes.ENUM("pending", "completed", "failed"),
      allowNull: false,
      defaultValue: "pending",
    },
    phone: { type: DataTypes.STRING, allowNull: true },
    gateway_txn_id: { type: DataTypes.STRING, allowNull: true },
    reference: { type: DataTypes.STRING, allowNull: true },
    notes: { type: DataTypes.STRING, allowNull: true },
  },
  {
    timestamps: true,
    tableName: "payments",
  }
);

export default Payment;
