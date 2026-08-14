import { Court, CourtWorkingHour, CourtClosure, CourtService } from "../models/index.js";
import { generateSlots, HEARING_DURATION_MIN } from "../utils/slots.js";
import { logAction } from "../utils/audit.js";

export const getHours = async (req, res) => {
  const courtId = req.user.court_id;
  const court = await Court.findByPk(courtId);
  if (!court) return res.status(404).json({ success: false, message: "No court assigned yet" });
  const hours = await CourtWorkingHour.findAll({
    where: { court_id: courtId },
    order: [["day_of_week", "ASC"]],
  });
  const closures = await CourtClosure.findAll({
    where: { court_id: courtId },
    order: [["off_date", "ASC"]],
  });
  res.json({
    success: true,
    data: { slot_capacity: court.slot_capacity, hours, closures },
  });
};

export const saveHours = async (req, res) => {
  const courtId = req.user.court_id;
  const court = await Court.findByPk(courtId);
  if (!court) return res.status(404).json({ success: false, message: "No court assigned yet" });

  const { slot_capacity, hours } = req.validatedData;
  if (slot_capacity != null) {
    await court.update({ slot_capacity });
  }

  if (Array.isArray(hours)) {
    await CourtWorkingHour.destroy({ where: { court_id: courtId } });
    await CourtWorkingHour.bulkCreate(
      hours.map((h) => ({
        court_id: courtId,
        day_of_week: h.day_of_week,
        start_time: h.start_time.length === 5 ? `${h.start_time}:00` : h.start_time,
        end_time: h.end_time.length === 5 ? `${h.end_time}:00` : h.end_time,
        is_working: h.is_working,
      }))
    );
  }

  await logAction(req.user.id, "Updated court working hours", court.name);
  const nextHours = await CourtWorkingHour.findAll({
    where: { court_id: courtId },
    order: [["day_of_week", "ASC"]],
  });
  await court.reload();
  res.json({
    success: true,
    message: "Hours saved",
    data: { slot_capacity: court.slot_capacity, hours: nextHours },
  });
};

export const addClosure = async (req, res) => {
  const row = await CourtClosure.create({
    ...req.validatedData,
    court_id: req.user.court_id,
  });
  res.status(201).json({ success: true, message: "Closure added", data: row });
};

export const removeClosure = async (req, res) => {
  const row = await CourtClosure.findOne({
    where: { id: req.params.id, court_id: req.user.court_id },
  });
  if (!row) return res.status(404).json({ success: false, message: "Closure not found" });
  await row.destroy();
  res.json({ success: true, message: "Closure removed" });
};

export const listSlots = async (req, res) => {
  const courtId = Number(req.params.id);
  const date = String(req.query.date || "");
  const kind = req.query.kind === "hearing" ? "hearing" : "service";
  let durationMin = HEARING_DURATION_MIN;

  if (kind === "service" && req.query.service_id) {
    const service = await CourtService.findOne({
      where: { id: req.query.service_id, court_id: courtId, is_active: true },
    });
    if (!service) return res.status(404).json({ success: false, message: "Service not found" });
    durationMin = service.duration_min || HEARING_DURATION_MIN;
  }

  try {
    const data = await generateSlots({
      courtId,
      date,
      durationMin,
      kind,
      judgeId: req.query.judge_id ? Number(req.query.judge_id) : undefined,
    });
    res.json({ success: true, data });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
