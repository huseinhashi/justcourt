import { Summons, Case } from "../models/index.js";
import { notify } from "../utils/notify.js";
import { logAction } from "../utils/audit.js";

export const generate = async (req, res) => {
  const caseRecord = await Case.findOne({
    where: { id: req.params.caseId, court_id: req.user.court_id, status: "approved" },
  });
  if (!caseRecord) return res.status(404).json({ success: false, message: "Case not found or not yet approved" });

  const existing = await Summons.findOne({ where: { case_id: caseRecord.id } });
  if (existing) return res.status(400).json({ success: false, message: "A summons already exists for this case" });

  const summons = await Summons.create({ case_id: caseRecord.id });
  await caseRecord.update({ status: "summons_issued" });

  await notify(caseRecord.filed_by, `Summons has been issued for ${caseRecord.case_number}.`, "summons");
  if (caseRecord.lawyer_id) await notify(caseRecord.lawyer_id, `Summons has been issued for ${caseRecord.case_number}.`, "summons");
  await logAction(req.user.id, "Issued summons", caseRecord.case_number);

  res.status(201).json({ success: true, message: "Summons generated", data: summons });
};

const FORWARD_ONLY = { issued: "served", served: "acknowledged" };

export const advanceStatus = async (req, res) => {
  const summons = await Summons.findByPk(req.params.id, { include: [Case] });
  if (!summons) return res.status(404).json({ success: false, message: "Summons not found" });

  const { status } = req.validatedData;
  if (FORWARD_ONLY[summons.status] !== status) {
    return res.status(400).json({
      success: false,
      message: `A summons can only move from "${summons.status}" to "${FORWARD_ONLY[summons.status]}"`,
    });
  }

  await summons.update({ status });
  await logAction(req.user.id, `Summons marked ${status}`, summons.Case?.case_number || `Summons #${summons.id}`);

  res.json({ success: true, message: `Summons marked ${status}`, data: summons });
};
