import {
  Case,
  CaseParty,
  CaseDocument,
  Summons,
  Hearing,
  Court,
  User,
} from "../models/index.js";
import { generateCaseNumber } from "../utils/caseNumber.js";
import { notify } from "../utils/notify.js";
import { logAction } from "../utils/audit.js";

const attachDocuments = async (caseId, files, uploadedBy) => {
  if (!files || !files.length) return;
  await CaseDocument.bulkCreate(
    files.map((f) => ({
      case_id: caseId,
      name: f.originalname,
      path: `uploads/case-documents/${f.filename}`,
      uploaded_by: uploadedBy,
    }))
  );
};

const notifyCourtStaff = async (courtId, message) => {
  const staff = await User.findAll({
    where: { court_id: courtId, role: "court_staff", is_active: true },
  });
  await Promise.all(staff.map((s) => notify(s.id, message, "case")));
};

// ---------- Filing (citizen / lawyer, civil only) ----------
export const fileCase = async (req, res) => {
  const data = req.validatedData;
  const isLawyer = req.user.role === "lawyer";

  let filedBy = req.user.id;
  let lawyerId = null;

  if (isLawyer) {
    const lawyer = await User.findByPk(req.user.id);
    if (lawyer.approval_status !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Your lawyer account is still awaiting approval - you can't file cases yet.",
      });
    }
    if (!data.client_id) {
      return res.status(400).json({ success: false, message: "A client is required" });
    }
    const client = await User.findOne({
      where: { id: data.client_id, role: "citizen", is_active: true },
    });
    if (!client) {
      return res.status(400).json({ success: false, message: "Client not found" });
    }
    filedBy = client.id;
    lawyerId = req.user.id;
  } else if (data.lawyer_id) {
    lawyerId = data.lawyer_id;
  }

  if (!data.court_id) {
    return res.status(400).json({ success: false, message: "A court is required" });
  }

  const plaintiff =
    isLawyer
      ? await User.findByPk(filedBy)
      : null;

  const caseNumber = await generateCaseNumber();
  const newCase = await Case.create({
    case_number: caseNumber,
    case_type: "civil", // this endpoint only ever files civil cases, regardless of what's sent
    title: data.title,
    description: data.description,
    court_id: data.court_id,
    filed_by: filedBy,
    lawyer_id: lawyerId,
  });

  await CaseParty.create({
    case_id: newCase.id,
    role: "plaintiff",
    name: plaintiff?.full_name || req.user.full_name,
    user_id: filedBy,
  });
  await CaseParty.create({ case_id: newCase.id, role: "defendant", name: data.defendant_name, user_id: null });
  if (lawyerId) {
    const lawyer = await User.findByPk(lawyerId);
    await CaseParty.create({ case_id: newCase.id, role: "counsel", name: lawyer.full_name, user_id: lawyerId });
  }

  await attachDocuments(newCase.id, req.files, req.user.id);

  await notify(filedBy, `Your case ${caseNumber} was submitted and is awaiting review.`, "case");
  if (lawyerId) await notify(lawyerId, `You were added as counsel on ${caseNumber}.`, "case");
  await notifyCourtStaff(data.court_id, `New filing ${caseNumber} needs review.`);
  await logAction(req.user.id, "Filed case", caseNumber);

  res.status(201).json({ success: true, message: "Case filed successfully", data: newCase });
};

// ---------- Registration (police, criminal only) ----------
export const registerCase = async (req, res) => {
  const data = req.validatedData;

  const caseNumber = await generateCaseNumber();
  const newCase = await Case.create({
    case_number: caseNumber,
    case_type: "criminal",
    title: data.title,
    description: data.description,
    court_id: req.user.court_id, // an officer's own court, never chosen by the client
    filed_by: req.user.id,
  });

  await CaseParty.create({ case_id: newCase.id, role: "accused", name: data.accused_name, user_id: null });
  if (data.complainant_name) {
    await CaseParty.create({ case_id: newCase.id, role: "complainant", name: data.complainant_name, user_id: null });
  }

  await attachDocuments(newCase.id, req.files, req.user.id);

  await notify(req.user.id, `Case ${caseNumber} registered and awaiting review.`, "case");
  await notifyCourtStaff(req.user.court_id, `New filing ${caseNumber} needs review.`);
  await logAction(req.user.id, "Registered criminal case", caseNumber);

  res.status(201).json({ success: true, message: "Case registered successfully", data: newCase });
};

// ---------- Lists ----------
export const listMine = async (req, res) => {
  const where =
    req.user.role === "lawyer" ? { lawyer_id: req.user.id } :
    req.user.role === "judge" ? { judge_id: req.user.id } :
    { filed_by: req.user.id }; // citizen, police

  const cases = await Case.findAll({
    where,
    include: [{ model: Court, attributes: ["id", "name", "location"] }],
    order: [["createdAt", "DESC"]],
  });
  res.json({ success: true, data: cases });
};

export const listNewFilings = async (req, res) => {
  const cases = await Case.findAll({
    where: { court_id: req.user.court_id, status: "submitted" },
    order: [["createdAt", "ASC"]],
  });
  res.json({ success: true, data: cases });
};

export const listAllForCourt = async (req, res) => {
  const cases = await Case.findAll({
    where: { court_id: req.user.court_id },
    order: [["createdAt", "DESC"]],
  });
  res.json({ success: true, data: cases });
};

// ---------- Detail (the one shared page every role lands on) ----------
export const getById = async (req, res) => {
  const caseRecord = await Case.findByPk(req.params.id, {
    include: [
      { model: CaseParty },
      { model: CaseDocument },
      { model: Summons },
      {
        model: Hearing,
        include: [{ model: User, as: "judge", attributes: ["id", "full_name"] }],
      },
      { model: Court },
      { model: User, as: "judge", attributes: ["id", "full_name"] },
      { model: User, as: "lawyer", attributes: ["id", "full_name", "firm_name"] },
      { model: User, as: "filer", attributes: ["id", "full_name"] },
    ],
  });

  if (!caseRecord) return res.status(404).json({ success: false, message: "Case not found" });

  const { role, id, court_id } = req.user;
  const canView =
    role === "super_admin" ||
    (["court_staff", "court_admin", "judge"].includes(role) && caseRecord.court_id === court_id) ||
    caseRecord.filed_by === id ||
    caseRecord.lawyer_id === id;

  if (!canView) {
    return res.status(403).json({ success: false, message: "You don't have access to this case" });
  }

  res.json({ success: true, data: caseRecord });
};

// ---------- Status transitions owned directly by Case (not Summons/Hearing) ----------
export const approve = async (req, res) => {
  const caseRecord = await Case.findOne({ where: { id: req.params.id, court_id: req.user.court_id, status: "submitted" } });
  if (!caseRecord) return res.status(404).json({ success: false, message: "Case not found or not awaiting review" });

  await caseRecord.update({ status: "approved" });
  await notify(caseRecord.filed_by, `Your case ${caseRecord.case_number} has been approved.`, "case");
  if (caseRecord.lawyer_id) await notify(caseRecord.lawyer_id, `Case ${caseRecord.case_number} has been approved.`, "case");
  await logAction(req.user.id, "Approved case", caseRecord.case_number);

  res.json({ success: true, message: "Case approved", data: caseRecord });
};

export const reject = async (req, res) => {
  const caseRecord = await Case.findOne({ where: { id: req.params.id, court_id: req.user.court_id, status: "submitted" } });
  if (!caseRecord) return res.status(404).json({ success: false, message: "Case not found or not awaiting review" });

  await caseRecord.update({ status: "rejected" });
  await notify(caseRecord.filed_by, `Your case ${caseRecord.case_number} was rejected. Contact court staff for details.`, "case");
  await logAction(req.user.id, "Rejected case", caseRecord.case_number);

  res.json({ success: true, message: "Case rejected", data: caseRecord });
};

// Only the citizen who filed the case can attach or change its lawyer
export const addLawyer = async (req, res) => {
  const caseRecord = await Case.findOne({ where: { id: req.params.id, filed_by: req.user.id } });
  if (!caseRecord) return res.status(404).json({ success: false, message: "Case not found" });
  if (["closed", "rejected", "judgment"].includes(caseRecord.status)) {
    return res.status(400).json({
      success: false,
      message: "A lawyer cannot be attached or changed at this stage",
    });
  }

  const lawyer = await User.findOne({
    where: {
      id: req.validatedData.lawyer_id,
      role: "lawyer",
      approval_status: "approved",
      is_active: true,
    },
  });
  if (!lawyer) return res.status(400).json({ success: false, message: "Lawyer not found or not yet approved" });
  if (caseRecord.lawyer_id === lawyer.id) {
    return res.json({ success: true, message: "Lawyer already attached", data: caseRecord });
  }

  const previousLawyerId = caseRecord.lawyer_id;
  await caseRecord.update({ lawyer_id: lawyer.id });
  await CaseParty.destroy({ where: { case_id: caseRecord.id, role: "counsel" } });
  await CaseParty.create({ case_id: caseRecord.id, role: "counsel", name: lawyer.full_name, user_id: lawyer.id });

  await notify(lawyer.id, `You were added as counsel on ${caseRecord.case_number}.`, "case");
  if (previousLawyerId) {
    await notify(
      previousLawyerId,
      `You are no longer counsel on ${caseRecord.case_number}.`,
      "case"
    );
  }
  await logAction(
    req.user.id,
    previousLawyerId ? "Changed lawyer on case" : "Added lawyer to case",
    caseRecord.case_number
  );

  res.json({ success: true, message: "Lawyer added to case", data: caseRecord });
};

// Judge issues the judgment - can optionally attach one file (the ruling)
export const issueJudgment = async (req, res) => {
  const caseRecord = await Case.findOne({ where: { id: req.params.id, judge_id: req.user.id, status: "in_progress" } });
  if (!caseRecord) return res.status(404).json({ success: false, message: "Case not found or not ready for judgment" });

  const openHearing = await Hearing.findOne({
    where: { case_id: caseRecord.id, status: "scheduled" },
  });
  if (openHearing) {
    return res.status(400).json({
      success: false,
      message: "Record the current hearing outcome before issuing judgment",
    });
  }

  await caseRecord.update({ status: "judgment" });

  if (req.file) {
    await CaseDocument.create({
      case_id: caseRecord.id,
      name: req.file.originalname,
      path: `uploads/case-documents/${req.file.filename}`,
      uploaded_by: req.user.id,
    });
  }

  await notify(caseRecord.filed_by, `Judgment has been issued for ${caseRecord.case_number}.`, "case");
  if (caseRecord.lawyer_id) await notify(caseRecord.lawyer_id, `Judgment has been issued for ${caseRecord.case_number}.`, "case");
  await logAction(req.user.id, "Issued judgment", caseRecord.case_number);

  res.json({ success: true, message: "Judgment issued", data: caseRecord });
};

export const closeCase = async (req, res) => {
  const caseRecord = await Case.findOne({ where: { id: req.params.id, status: "judgment" } });
  if (!caseRecord) return res.status(404).json({ success: false, message: "Case not found or not ready to close" });

  await caseRecord.update({ status: "closed" });
  await notify(caseRecord.filed_by, `Case ${caseRecord.case_number} is now closed.`, "case");
  await logAction(req.user.id, "Closed case", caseRecord.case_number);

  res.json({ success: true, message: "Case closed", data: caseRecord });
};

/** Move case to another active court; clear judge; drop open hearings */
export const transfer = async (req, res) => {
  const targetCourtId = req.validatedData.court_id;

  const caseRecord = await Case.findOne({
    where: { id: req.params.id, court_id: req.user.court_id },
  });
  if (!caseRecord) {
    return res.status(404).json({ success: false, message: "Case not found at your court" });
  }
  if (["closed", "rejected"].includes(caseRecord.status)) {
    return res.status(400).json({
      success: false,
      message: "Closed or rejected cases cannot be transferred",
    });
  }
  if (targetCourtId === caseRecord.court_id) {
    return res.status(400).json({ success: false, message: "Case is already at that court" });
  }

  const targetCourt = await Court.findOne({
    where: { id: targetCourtId, is_active: true },
  });
  if (!targetCourt) {
    return res.status(400).json({ success: false, message: "Destination court not found or inactive" });
  }

  await Hearing.destroy({
    where: { case_id: caseRecord.id, status: "scheduled" },
  });

  await caseRecord.update({
    court_id: targetCourt.id,
    judge_id: null,
  });

  const message = `Case ${caseRecord.case_number} was transferred to ${targetCourt.name}.`;
  await notify(caseRecord.filed_by, message, "case");
  if (caseRecord.lawyer_id) await notify(caseRecord.lawyer_id, message, "case");
  await notifyCourtStaff(
    targetCourt.id,
    `Case ${caseRecord.case_number} was transferred to your court and needs attention.`
  );
  await logAction(
    req.user.id,
    "Transferred case",
    `${caseRecord.case_number} → ${targetCourt.name}`
  );

  res.json({ success: true, message: "Case transferred", data: caseRecord });
};
