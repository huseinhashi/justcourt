import { CaseParty } from "../models/index.js";
import { logAction } from "../utils/audit.js";

// Plaintiff/defendant (or accused/complainant) are created automatically
// when a case is filed - this is only for adding an extra party later,
// e.g. a witness court staff or a judge wants on record.
export const add = async (req, res) => {
  const party = await CaseParty.create(req.validatedData);
  await logAction(req.user.id, "Added case party", `${party.role}: ${party.name}`);

  res.status(201).json({ success: true, message: "Party added", data: party });
};
