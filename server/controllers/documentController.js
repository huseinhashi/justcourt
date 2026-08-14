import { CaseDocument, Case } from "../models/index.js";
import { logAction } from "../utils/audit.js";

// Documents only ever get added, never edited - this is the whole
// lifecycle for this module.
export const upload = async (req, res) => {
  const caseRecord = await Case.findByPk(req.body.case_id);
  if (!caseRecord) return res.status(404).json({ success: false, message: "Case not found" });

  if (!req.files || !req.files.length) {
    return res.status(400).json({ success: false, message: "No files were uploaded" });
  }

  const docs = await CaseDocument.bulkCreate(
    req.files.map((f) => ({
      case_id: caseRecord.id,
      name: f.originalname,
      path: `uploads/case-documents/${f.filename}`,
      uploaded_by: req.user.id,
    }))
  );

  await logAction(req.user.id, `Uploaded ${docs.length} document(s)`, caseRecord.case_number);

  res.status(201).json({ success: true, message: "Document(s) added", data: docs });
};
