import { Hearing, Case, User } from "../models/index.js";
import { notify } from "../utils/notify.js";
import { logAction } from "../utils/audit.js";
import { assertHearingSlot } from "../utils/slots.js";

const SCHEDULE_STATUSES = ["summons_issued", "hearing_scheduled", "in_progress"];

// Used both by Court Staff (the first hearing, once summons is issued)
// and by a Judge (any follow-up hearing) - same action either way.
export const schedule = async (req, res) => {
  const { case_id, date, time, judge_id } = req.validatedData;

  const caseRecord = await Case.findByPk(case_id);
  if (!caseRecord) return res.status(404).json({ success: false, message: "Case not found" });

  if (
    ["court_staff", "judge"].includes(req.user.role) &&
    caseRecord.court_id !== req.user.court_id
  ) {
    return res.status(403).json({ success: false, message: "Case is not at your court" });
  }

  if (!SCHEDULE_STATUSES.includes(caseRecord.status)) {
    return res.status(400).json({
      success: false,
      message: "Hearings can only be scheduled after summons is issued",
    });
  }

  const openHearing = await Hearing.findOne({
    where: { case_id, status: "scheduled" },
  });
  if (openHearing) {
    return res.status(400).json({
      success: false,
      message: "Complete the current hearing before scheduling another",
    });
  }

  const judge = await User.findOne({
    where: {
      id: judge_id,
      role: "judge",
      court_id: caseRecord.court_id,
      is_active: true,
    },
  });
  if (!judge) {
    return res.status(400).json({
      success: false,
      message: "Judge not found or not active at this court",
    });
  }

  try {
    await assertHearingSlot({
      courtId: caseRecord.court_id,
      date,
      time,
      judgeId: judge_id,
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }

  const hearing = await Hearing.create({ case_id, date, time: String(time).slice(0, 5), judge_id });

  const updates = { judge_id };
  if (caseRecord.status === "summons_issued") updates.status = "hearing_scheduled";
  await caseRecord.update(updates);

  await notify(caseRecord.filed_by, `Hearing scheduled for ${caseRecord.case_number} on ${date}.`, "hearing");
  if (caseRecord.lawyer_id) await notify(caseRecord.lawyer_id, `Hearing scheduled for ${caseRecord.case_number} on ${date}.`, "hearing");
  await notify(judge_id, `You have a hearing scheduled for ${caseRecord.case_number} on ${date}.`, "hearing");
  await logAction(req.user.id, "Scheduled hearing", caseRecord.case_number);

  res.status(201).json({ success: true, message: "Hearing scheduled", data: hearing });
};

export const recordOutcome = async (req, res) => {
  const hearing = await Hearing.findOne({ where: { id: req.params.id, judge_id: req.user.id, status: "scheduled" }, include: [Case] });
  if (!hearing) return res.status(404).json({ success: false, message: "Hearing not found or already recorded" });

  await hearing.update({ status: "completed", outcome: req.validatedData.outcome });

  const caseRecord = hearing.Case;
  if (caseRecord.status === "hearing_scheduled") await caseRecord.update({ status: "in_progress" });

  await notify(caseRecord.filed_by, `Hearing outcome recorded for ${caseRecord.case_number}.`, "hearing");
  await logAction(req.user.id, "Recorded hearing outcome", caseRecord.case_number);

  res.json({ success: true, message: "Outcome recorded", data: hearing });
};

export const listMine = async (req, res) => {
  const hearings = await Hearing.findAll({
    where: { judge_id: req.user.id, status: "scheduled" },
    include: [Case],
    order: [["date", "ASC"], ["time", "ASC"]],
  });
  res.json({ success: true, data: hearings });
};
