import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

// One row per event, for one user. The notifications page is just
// "give me my rows, newest first" - nothing more complex than that.
const Notification = sequelize.define(
  "Notification",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    message: { type: DataTypes.STRING, allowNull: false },
    type: { type: DataTypes.STRING, allowNull: false },
    is_read: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    timestamps: true,
    tableName: "notifications",
  }
);

export default Notification;
