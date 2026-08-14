import { DataTypes } from "sequelize";
import sequelize from "../database/connection.js";

const CaseDocument = sequelize.define(
  "CaseDocument",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    case_id: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    // Relative path under /uploads, e.g. "uploads/case-documents/172-file.pdf"
    // The frontend builds the full link by joining this with its API base URL.
    path: { type: DataTypes.STRING, allowNull: false },
    uploaded_by: { type: DataTypes.INTEGER, allowNull: false },
  },
  {
    timestamps: true,
    tableName: "case_documents",
  }
);

export default CaseDocument;
