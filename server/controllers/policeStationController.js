import { PoliceStation, User, Court } from "../models/index.js";
import { logAction } from "../utils/audit.js";

const officerAttrs = ["id", "full_name", "email", "phone", "is_active", "station_id", "court_id", "role"];

export const save = async (req, res) => {
  const { id } = req.body;

  if (id) {
    const station = await PoliceStation.findByPk(id);
    if (!station) return res.status(404).json({ success: false, message: "Station not found" });
    await station.update(req.validatedData);
    await logAction(req.user.id, "Updated police station", station.name);
    return res.json({ success: true, message: "Station updated", data: station });
  }

  const station = await PoliceStation.create(req.validatedData);
  await logAction(req.user.id, "Created police station", station.name);
  res.status(201).json({ success: true, message: "Station created", data: station });
};

/** Admin list: all stations. Dropdowns: ?active=1 */
export const list = async (req, res) => {
  const where = {};
  if (req.query.active === "1") where.is_active = true;

  const stations = await PoliceStation.findAll({
    where,
    include: [
      { model: Court, attributes: ["id", "name", "is_active"] },
      {
        model: User,
        attributes: officerAttrs,
        where: { role: "police" },
        required: false,
      },
    ],
    order: [["name", "ASC"]],
  });
  res.json({ success: true, data: stations });
};

export const getOne = async (req, res) => {
  const station = await PoliceStation.findByPk(req.params.id, {
    include: [
      { model: Court, attributes: ["id", "name", "location", "is_active"] },
      {
        model: User,
        attributes: officerAttrs,
        where: { role: "police" },
        required: false,
      },
    ],
  });
  if (!station) {
    return res.status(404).json({ success: false, message: "Station not found" });
  }
  res.json({ success: true, data: station });
};

export const setStatus = async (req, res) => {
  const station = await PoliceStation.findByPk(req.params.id);
  if (!station) {
    return res.status(404).json({ success: false, message: "Station not found" });
  }
  await station.update({ is_active: req.validatedData.is_active });
  await logAction(
    req.user.id,
    req.validatedData.is_active ? "Activated police station" : "Deactivated police station",
    station.name
  );
  res.json({ success: true, message: "Station status updated", data: station });
};

export const addOfficer = async (req, res) => {
  const station = await PoliceStation.findByPk(req.validatedData.station_id);
  if (!station) return res.status(404).json({ success: false, message: "Station not found" });

  const existing = await User.findOne({ where: { email: req.validatedData.email } });
  if (existing) {
    return res.status(400).json({ success: false, message: "Email already registered" });
  }

  const officer = await User.create({
    ...req.validatedData,
    role: "police",
    court_id: station.court_id,
    is_active: true,
  });
  await logAction(req.user.id, "Added police officer", `${officer.full_name} (${station.name})`);

  res.status(201).json({ success: true, message: "Officer added", data: officer });
};

export const updateOfficer = async (req, res) => {
  const officer = await User.findOne({
    where: { id: req.params.id, role: "police" },
  });
  if (!officer) {
    return res.status(404).json({ success: false, message: "Officer not found" });
  }

  const { email, password, ...rest } = req.validatedData;
  if (email && email !== officer.email) {
    const taken = await User.findOne({ where: { email } });
    if (taken) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }
  }

  const updates = { ...rest, email };
  if (password) updates.password = password;
  await officer.update(updates);
  await logAction(req.user.id, "Updated police officer", officer.full_name);

  res.json({ success: true, message: "Officer updated", data: officer });
};

export const setOfficerStatus = async (req, res) => {
  const officer = await User.findOne({
    where: { id: req.params.id, role: "police" },
  });
  if (!officer) {
    return res.status(404).json({ success: false, message: "Officer not found" });
  }

  await officer.update({ is_active: req.validatedData.is_active });
  await logAction(
    req.user.id,
    req.validatedData.is_active ? "Activated police officer" : "Deactivated police officer",
    officer.full_name
  );
  res.json({ success: true, message: "Officer status updated", data: officer });
};
