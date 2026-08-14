import { Op } from "sequelize";
import { Court, CourtWorkingHour, CourtClosure, Appointment, Hearing } from "../models/index.js";

export const HEARING_DURATION_MIN = 60;
export const SLOT_STEP_MIN = 60;

export const hhmmToMin = (t) => {
  const [h, m] = String(t).slice(0, 5).split(":").map(Number);
  return h * 60 + m;
};

export const minToHhmm = (mins) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

export const intervalsOverlap = (aStart, aDur, bStart, bDur) =>
  aStart < bStart + bDur && aStart + aDur > bStart;

const todayStr = () => {
  const n = new Date();
  const p = (x) => String(x).padStart(2, "0");
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
};

const nowMins = () => {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
};

export const getCourtDayWindow = async (courtId, date) => {
  const dow = new Date(`${date}T00:00:00`).getDay();
  const hours = await CourtWorkingHour.findOne({
    where: { court_id: courtId, day_of_week: dow },
  });
  if (!hours || !hours.is_working) {
    return { closed: true, reason: "Court is closed this day" };
  }

  const closures = await CourtClosure.findAll({
    where: { court_id: courtId, off_date: date },
  });
  for (const c of closures) {
    if (!c.start_time && !c.end_time) {
      return { closed: true, reason: c.reason || "Court is closed this date" };
    }
  }

  return {
    closed: false,
    startMin: hhmmToMin(hours.start_time),
    endMin: hhmmToMin(hours.end_time),
    closures,
  };
};

const loadCitizenBookings = async (courtId, date) => {
  const rows = await Appointment.findAll({
    where: {
      court_id: courtId,
      date,
      status: { [Op.in]: ["paid", "completed"] },
      time: { [Op.ne]: null },
    },
  });
  return rows.map((r) => ({
    start: hhmmToMin(r.time),
    dur: r.duration_min || SLOT_STEP_MIN,
  }));
};

export const countCitizenOverlap = (bookings, startMin, durationMin) =>
  bookings.filter((b) => intervalsOverlap(startMin, durationMin, b.start, b.dur)).length;

export const generateSlots = async ({
  courtId,
  date,
  durationMin,
  kind,
  judgeId,
}) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Use date format YYYY-MM-DD");
  }
  if (date < todayStr()) {
    return { date, duration_min: durationMin, slots: [], reason: "Date is in the past" };
  }

  const court = await Court.findByPk(courtId);
  if (!court || !court.is_active) {
    throw new Error("Court not found");
  }

  const window = await getCourtDayWindow(courtId, date);
  if (window.closed) {
    return { date, duration_min: durationMin, slots: [], reason: window.reason };
  }

  const capacity = Math.max(1, Number(court.slot_capacity) || 1);
  const citizenBookings = kind === "service" ? await loadCitizenBookings(courtId, date) : [];

  let judgeBusy = [];
  if (kind === "hearing" && judgeId) {
    const hearings = await Hearing.findAll({
      where: { judge_id: judgeId, date, status: "scheduled" },
    });
    judgeBusy = hearings.map((h) => ({
      start: hhmmToMin(h.time),
      dur: HEARING_DURATION_MIN,
    }));
  }

  const slots = [];
  for (let cursor = window.startMin; cursor + durationMin <= window.endMin; cursor += SLOT_STEP_MIN) {
    if (date === todayStr() && cursor <= nowMins()) continue;

    let blocked = false;
    for (const c of window.closures) {
      if (!c.start_time || !c.end_time) continue;
      const os = hhmmToMin(c.start_time);
      const oe = hhmmToMin(c.end_time);
      if (intervalsOverlap(cursor, durationMin, os, oe - os)) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    if (kind === "service") {
      const n = countCitizenOverlap(citizenBookings, cursor, durationMin);
      if (n >= capacity) continue;
    }

    if (kind === "hearing" && judgeBusy.some((b) => intervalsOverlap(cursor, durationMin, b.start, b.dur))) {
      continue;
    }

    slots.push(minToHhmm(cursor));
  }

  return { date, duration_min: durationMin, slot_step_min: SLOT_STEP_MIN, slots };
};

export const assertServiceSlot = async ({ courtId, date, time, durationMin, excludeAppointmentId }) => {
  const court = await Court.findByPk(courtId);
  if (!court) throw new Error("Court not found");

  const when = new Date(`${date}T${String(time).slice(0, 5)}:00`);
  if (Number.isNaN(when.getTime()) || when.getTime() < Date.now()) {
    throw new Error("Slot is in the past");
  }

  const window = await getCourtDayWindow(courtId, date);
  if (window.closed) throw new Error(window.reason);

  const startMin = hhmmToMin(time);
  if (startMin < window.startMin || startMin + durationMin > window.endMin) {
    throw new Error("Slot is outside court working hours");
  }
  if ((startMin - window.startMin) % SLOT_STEP_MIN !== 0) {
    throw new Error("Time is not a valid court slot");
  }

  for (const c of window.closures) {
    if (!c.start_time || !c.end_time) continue;
    const os = hhmmToMin(c.start_time);
    const oe = hhmmToMin(c.end_time);
    if (intervalsOverlap(startMin, durationMin, os, oe - os)) {
      throw new Error("Court is closed during this slot");
    }
  }

  const where = {
    court_id: courtId,
    date,
    status: { [Op.in]: ["paid", "completed"] },
    time: { [Op.ne]: null },
  };
  if (excludeAppointmentId) where.id = { [Op.ne]: excludeAppointmentId };
  const rows = await Appointment.findAll({ where });
  const bookings = rows.map((r) => ({
    start: hhmmToMin(r.time),
    dur: r.duration_min || SLOT_STEP_MIN,
  }));
  const capacity = Math.max(1, Number(court.slot_capacity) || 1);
  if (countCitizenOverlap(bookings, startMin, durationMin) >= capacity) {
    throw new Error("This slot is full");
  }
};

export const assertHearingSlot = async ({ courtId, date, time, judgeId, excludeHearingId }) => {
  const when = new Date(`${date}T${String(time).slice(0, 5)}:00`);
  if (Number.isNaN(when.getTime()) || when.getTime() < Date.now()) {
    throw new Error("Hearing date and time cannot be in the past");
  }

  const window = await getCourtDayWindow(courtId, date);
  if (window.closed) throw new Error(window.reason);

  const startMin = hhmmToMin(time);
  const durationMin = HEARING_DURATION_MIN;
  if (startMin < window.startMin || startMin + durationMin > window.endMin) {
    throw new Error("Hearing is outside court working hours");
  }
  if ((startMin - window.startMin) % SLOT_STEP_MIN !== 0) {
    throw new Error("Time is not a valid court slot");
  }

  const where = { judge_id: judgeId, date, status: "scheduled" };
  if (excludeHearingId) where.id = { [Op.ne]: excludeHearingId };
  const hearings = await Hearing.findAll({ where });
  const busy = hearings.some((h) =>
    intervalsOverlap(startMin, durationMin, hhmmToMin(h.time), HEARING_DURATION_MIN)
  );
  if (busy) {
    throw new Error("This judge already has a hearing in that slot");
  }
};
