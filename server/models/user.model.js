import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";
import bcrypt from "bcryptjs";

// One table for every role in the system. Which fields matter depends on
// the role: firm_name/bar_number/approval_status/verification_files only
// apply to lawyers; court_id applies to judges, staff, admins and police;
// station_id only applies to police officers.
const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    full_name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: true },
    role: {
      type: DataTypes.ENUM(
        "citizen",
        "lawyer",
        "police",
        "judge",
        "court_staff",
        "court_admin",
        "super_admin"
      ),
      allowNull: false,
      defaultValue: "citizen",
    },
    court_id: { type: DataTypes.INTEGER, allowNull: true },
    station_id: { type: DataTypes.INTEGER, allowNull: true },
    firm_name: { type: DataTypes.STRING, allowNull: true },
    bar_number: { type: DataTypes.STRING, allowNull: true },
    approval_status: {
      type: DataTypes.ENUM("pending", "approved", "rejected"),
      allowNull: true, // only ever set for lawyers
    },
    verification_files: { type: DataTypes.JSON, allowNull: true },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    timestamps: true,
    tableName: "users",
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, await bcrypt.genSalt(10));
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed("password")) {
          user.password = await bcrypt.hash(user.password, await bcrypt.genSalt(10));
        }
      },
    },
  }
);

User.prototype.checkPassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

export default User;
