import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const Summons = sequelize.define(
  "Summons",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    case_id: { type: DataTypes.INTEGER, allowNull: false },
    // Moves forward only: issued -> served -> acknowledged
    status: {
      type: DataTypes.ENUM("issued", "served", "acknowledged"),
      defaultValue: "issued",
    },
    issued_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    timestamps: true,
    tableName: "summons",
  }
);

export default Summons;
