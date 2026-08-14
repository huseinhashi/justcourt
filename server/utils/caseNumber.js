import { Case } from "../models/index.js";

// Generates the next case number, e.g. CASE-100301, CASE-100302...
// Simple and sequential - fine at this project's scale. If this ever
// needs to handle many simultaneous filings, this is the one place
// that would need a more concurrency-safe approach (e.g. a DB sequence).
export async function generateCaseNumber() {
  const latest = await Case.findOne({ order: [["id", "DESC"]] });
  const nextSeq = latest ? latest.id + 1 : 1;
  return `CASE-${100300 + nextSeq}`;
}
