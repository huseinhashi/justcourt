import { Court, User } from "../models/index.js";
import { logAction } from "../utils/audit.js";

const adminAttrs = ["id", "full_name", "email", "phone", "is_active", "court_id", "role"];

export const save = async (req, res) => {
  const { id } = req.body;

  if (id) {
    const court = await Court.findByPk(id);
    if (!court) return res.status(404).json({ success: false, message: "Court not found" });
    await court.update(req.validatedData);
    await logAction(req.user.id, "Updated court", court.name);
    return res.json({ success: true, message: "Court updated", data: court });
  }

  const court = await Court.create(req.validatedData);
  await logAction(req.user.id, "Created court", court.name);
  res.status(201).json({ success: true, message: "Court created", data: court });
};

/**
 * Default: active courts only (filing dropdowns, Flutter, etc.).
 * Super admin management list: ?all=1
 */
export const list = async (req, res) => {
  const where = {};
  const wantAll = req.query.all === "1" && req.user.role === "super_admin";
  if (!wantAll) where.is_active = true;

  const courts = await Court.findAll({
    where,
    include: [
      {
        model: User,
        attributes: adminAttrs,
        where: { role: "court_admin" },
        required: false,
      },
    ],
    order: [["name", "ASC"]],
  });
  res.json({ success: true, data: courts });
};

export const getOne = async (req, res) => {
  const court = await Court.findByPk(req.params.id, {
    include: [
      {
        model: User,
        attributes: adminAttrs,
        where: { role: "court_admin" },
        required: false,
      },
    ],
  });
  if (!court) return res.status(404).json({ success: false, message: "Court not found" });
  res.json({ success: true, data: court });
};

export const getMine = async (req, res) => {
  const court = await Court.findByPk(req.user.court_id);
  if (!court) return res.status(404).json({ success: false, message: "No court assigned yet" });
  res.json({ success: true, data: court });
};

export const setStatus = async (req, res) => {
  const court = await Court.findByPk(req.params.id);
  if (!court) return res.status(404).json({ success: false, message: "Court not found" });

  await court.update({ is_active: req.validatedData.is_active });
  await logAction(
    req.user.id,
    req.validatedData.is_active ? "Activated court" : "Deactivated court",
    court.name
  );
  res.json({ success: true, message: "Court status updated", data: court });
};

export const createAdmin = async (req, res) => {
  const court = await Court.findByPk(req.params.id);
  if (!court) return res.status(404).json({ success: false, message: "Court not found" });

  const existing = await User.findOne({ where: { email: req.validatedData.email } });
  if (existing) {
    return res.status(400).json({ success: false, message: "Email already registered" });
  }

  const admin = await User.create({
    ...req.validatedData,
    role: "court_admin",
    court_id: court.id,
    is_active: true,
  });
  await logAction(req.user.id, "Created court administrator", `${admin.full_name} (${court.name})`);

  res.status(201).json({ success: true, message: "Court administrator created", data: admin });
};

export const updateAdmin = async (req, res) => {
  const admin = await User.findOne({
    where: {
      id: req.params.adminId,
      role: "court_admin",
      court_id: req.params.id,
    },
  });
  if (!admin) {
    return res.status(404).json({ success: false, message: "Court administrator not found" });
  }

  const { email, password, ...rest } = req.validatedData;
  if (email && email !== admin.email) {
    const taken = await User.findOne({ where: { email } });
    if (taken) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }
  }

  const updates = { ...rest, email };
  if (password) updates.password = password;
  await admin.update(updates);
  await logAction(req.user.id, "Updated court administrator", admin.full_name);

  res.json({ success: true, message: "Court administrator updated", data: admin });
};

export const setAdminStatus = async (req, res) => {
  const admin = await User.findOne({
    where: {
      id: req.params.adminId,
      role: "court_admin",
      court_id: req.params.id,
    },
  });
  if (!admin) {
    return res.status(404).json({ success: false, message: "Court administrator not found" });
  }

  await admin.update({ is_active: req.validatedData.is_active });
  await logAction(
    req.user.id,
    req.validatedData.is_active ? "Activated court administrator" : "Deactivated court administrator",
    admin.full_name
  );
  res.json({ success: true, message: "Administrator status updated", data: admin });
};
