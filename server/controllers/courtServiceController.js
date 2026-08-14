import { CourtService } from "../models/index.js";
import { logAction } from "../utils/audit.js";

const ownCourt = (req) => req.user.court_id;

export const listPublic = async (req, res) => {
  const services = await CourtService.findAll({
    where: { court_id: req.params.id, is_active: true },
    order: [["name", "ASC"]],
  });
  res.json({ success: true, data: services });
};

export const listMine = async (req, res) => {
  const services = await CourtService.findAll({
    where: { court_id: ownCourt(req) },
    order: [["name", "ASC"]],
  });
  res.json({ success: true, data: services });
};

export const create = async (req, res) => {
  const service = await CourtService.create({
    ...req.validatedData,
    court_id: ownCourt(req),
  });
  await logAction(req.user.id, "Created court service", service.name);
  res.status(201).json({ success: true, message: "Service created", data: service });
};

export const update = async (req, res) => {
  const service = await CourtService.findOne({
    where: { id: req.params.id, court_id: ownCourt(req) },
  });
  if (!service) return res.status(404).json({ success: false, message: "Service not found" });
  await service.update(req.validatedData);
  await logAction(req.user.id, "Updated court service", service.name);
  res.json({ success: true, message: "Service updated", data: service });
};

export const setStatus = async (req, res) => {
  const service = await CourtService.findOne({
    where: { id: req.params.id, court_id: ownCourt(req) },
  });
  if (!service) return res.status(404).json({ success: false, message: "Service not found" });
  await service.update({ is_active: req.validatedData.is_active });
  res.json({ success: true, message: "Service status updated", data: service });
};
