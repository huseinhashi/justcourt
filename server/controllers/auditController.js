import { Op } from "sequelize";
import { AuditLog, User } from "../models/index.js";

// Read-only by design - there is deliberately no update or delete
// action anywhere for this model.
export const list = async (req, res) => {
  const { q } = req.query;
  const where = q
    ? { [Op.or]: [{ action: { [Op.like]: `%${q}%` } }, { entity: { [Op.like]: `%${q}%` } }] }
    : {};

  const logs = await AuditLog.findAll({
    where,
    include: [{ model: User, attributes: ["id", "full_name"] }],
    order: [["createdAt", "DESC"]],
    limit: 200,
  });

  res.json({ success: true, data: logs });
};
