import { User, Court, PoliceStation } from "../models/index.js";
import { logAction } from "../utils/audit.js";
import { notify } from "../utils/notify.js";

const publicUser = (user, extras = {}) => ({
  id: user.id,
  full_name: user.full_name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  court_id: user.court_id,
  station_id: user.station_id,
  firm_name: user.firm_name,
  bar_number: user.bar_number,
  approval_status: user.approval_status,
  verification_files: user.verification_files,
  is_active: user.is_active !== false,
  court_name: extras.court_name ?? user.Court?.name ?? null,
  station_name: extras.station_name ?? user.PoliceStation?.name ?? null,
});

export const getProfile = async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    include: [
      { model: Court, attributes: ["id", "name", "location"] },
      { model: PoliceStation, attributes: ["id", "name"] },
    ],
  });
  if (!user?.is_active) {
    return res.status(403).json({
      success: false,
      message: "This account has been deactivated.",
    });
  }
  res.json({ success: true, data: publicUser(user) });
};

export const updateProfile = async (req, res) => {
  const user = await User.findByPk(req.user.id);
  await user.update(req.validatedData);
  const fresh = await User.findByPk(user.id, {
    include: [
      { model: Court, attributes: ["id", "name", "location"] },
      { model: PoliceStation, attributes: ["id", "name"] },
    ],
  });
  res.json({ success: true, message: "Profile updated", data: publicUser(fresh) });
};

// ---------- Court Admin: staff & judges ----------
export const createStaffOrJudge = async (req, res) => {
  const existing = await User.findOne({ where: { email: req.validatedData.email } });
  if (existing) {
    return res.status(400).json({ success: false, message: "Email already registered" });
  }

  const user = await User.create({
    ...req.validatedData,
    court_id: req.user.court_id,
    is_active: true,
  });
  await logAction(req.user.id, `Added ${user.role}`, user.full_name);

  res.status(201).json({ success: true, message: "Account created", data: publicUser(user) });
};

export const listStaffAndJudges = async (req, res) => {
  const users = await User.findAll({
    where: { court_id: req.user.court_id, role: ["court_staff", "judge"] },
    order: [["full_name", "ASC"]],
  });
  res.json({ success: true, data: users.map((u) => publicUser(u)) });
};

/** Active judges at the caller's court — for hearing scheduling dropdowns */
export const listJudges = async (req, res) => {
  const judges = await User.findAll({
    where: {
      court_id: req.user.court_id,
      role: "judge",
      is_active: true,
    },
    order: [["full_name", "ASC"]],
  });
  res.json({ success: true, data: judges.map((u) => publicUser(u)) });
};

export const updateStaffOrJudge = async (req, res) => {
  const user = await User.findOne({
    where: {
      id: req.params.id,
      court_id: req.user.court_id,
      role: ["court_staff", "judge"],
    },
  });
  if (!user) {
    return res.status(404).json({ success: false, message: "Staff member not found at your court" });
  }

  const { email, password, ...rest } = req.validatedData;
  if (email && email !== user.email) {
    const taken = await User.findOne({ where: { email } });
    if (taken) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }
  }

  const updates = { ...rest, email };
  if (password) updates.password = password;

  await user.update(updates);
  await logAction(req.user.id, `Updated ${user.role}`, user.full_name);

  res.json({ success: true, message: "Account updated", data: publicUser(user) });
};

export const setStaffStatus = async (req, res) => {
  const user = await User.findOne({
    where: {
      id: req.params.id,
      court_id: req.user.court_id,
      role: ["court_staff", "judge"],
    },
  });
  if (!user) {
    return res.status(404).json({ success: false, message: "Staff member not found at your court" });
  }

  await user.update({ is_active: req.validatedData.is_active });
  await logAction(
    req.user.id,
    req.validatedData.is_active ? `Activated ${user.role}` : `Deactivated ${user.role}`,
    user.full_name
  );
  res.json({ success: true, message: "Status updated", data: publicUser(user) });
};

// ---------- Super Admin: lawyers ----------
export const listLawyers = async (req, res) => {
  const lawyers = await User.findAll({ where: { role: "lawyer" }, order: [["createdAt", "DESC"]] });
  res.json({ success: true, data: lawyers.map((u) => publicUser(u)) });
};

export const listCitizens = async (req, res) => {
  const citizens = await User.findAll({
    where: { role: "citizen", is_active: true },
    attributes: ["id", "full_name", "email", "phone"],
    order: [["full_name", "ASC"]],
  });
  res.json({
    success: true,
    data: citizens.map((u) => ({
      id: u.id,
      full_name: u.full_name,
      email: u.email,
      phone: u.phone,
    })),
  });
};

export const listApprovedLawyers = async (req, res) => {
  const lawyers = await User.findAll({
    where: { role: "lawyer", approval_status: "approved", is_active: true },
    attributes: ["id", "full_name", "firm_name", "bar_number", "email"],
    order: [["full_name", "ASC"]],
  });
  res.json({
    success: true,
    data: lawyers.map((u) => ({
      id: u.id,
      full_name: u.full_name,
      firm_name: u.firm_name,
      bar_number: u.bar_number,
      email: u.email,
    })),
  });
};

export const getLawyer = async (req, res) => {
  const lawyer = await User.findOne({ where: { id: req.params.id, role: "lawyer" } });
  if (!lawyer) {
    return res.status(404).json({ success: false, message: "Lawyer not found" });
  }
  res.json({ success: true, data: publicUser(lawyer) });
};

export const createLawyer = async (req, res) => {
  const existing = await User.findOne({ where: { email: req.validatedData.email } });
  if (existing) {
    return res.status(400).json({ success: false, message: "Email already registered" });
  }

  const lawyer = await User.create({
    ...req.validatedData,
    role: "lawyer",
    approval_status: req.validatedData.approval_status || "approved",
    is_active: true,
  });
  await logAction(req.user.id, "Created lawyer account", lawyer.full_name);
  res.status(201).json({ success: true, message: "Lawyer created", data: publicUser(lawyer) });
};

export const updateLawyer = async (req, res) => {
  const lawyer = await User.findOne({ where: { id: req.params.id, role: "lawyer" } });
  if (!lawyer) {
    return res.status(404).json({ success: false, message: "Lawyer not found" });
  }

  const { email, password, ...rest } = req.validatedData;
  if (email && email !== lawyer.email) {
    const taken = await User.findOne({ where: { email } });
    if (taken) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }
  }

  const updates = { ...rest, email };
  if (password) updates.password = password;
  await lawyer.update(updates);
  await logAction(req.user.id, "Updated lawyer account", lawyer.full_name);
  res.json({ success: true, message: "Lawyer updated", data: publicUser(lawyer) });
};

export const setLawyerApproval = async (req, res) => {
  const lawyer = await User.findOne({ where: { id: req.params.id, role: "lawyer" } });
  if (!lawyer) {
    return res.status(404).json({ success: false, message: "Lawyer not found" });
  }

  const status = req.validatedData.approval_status;
  await lawyer.update({ approval_status: status });

  const message =
    status === "approved"
      ? "Your lawyer account has been approved. You can now file and manage cases."
      : status === "pending"
        ? "Your lawyer account approval was revoked. Filing and services are paused until you are approved again."
        : "Your lawyer account application was rejected.";

  const actionLabel =
    status === "approved" ? "Approved" : status === "pending" ? "Disapproved" : "Rejected";

  await notify(lawyer.id, message, "account");
  await logAction(req.user.id, `${actionLabel} lawyer account`, lawyer.full_name);

  res.json({ success: true, message: "Lawyer status updated", data: publicUser(lawyer) });
};

export const setLawyerActive = async (req, res) => {
  const lawyer = await User.findOne({ where: { id: req.params.id, role: "lawyer" } });
  if (!lawyer) {
    return res.status(404).json({ success: false, message: "Lawyer not found" });
  }

  await lawyer.update({ is_active: req.validatedData.is_active });
  await logAction(
    req.user.id,
    req.validatedData.is_active ? "Activated lawyer" : "Deactivated lawyer",
    lawyer.full_name
  );
  res.json({ success: true, message: "Lawyer active status updated", data: publicUser(lawyer) });
};
