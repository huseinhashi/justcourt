import { AuditLog } from "../models/index.js";

// One line per meaningful action, forever. Never called from an update
// or delete route - only ever adds new rows, by design.
export async function logAction(actorId, action, entity) {
  return AuditLog.create({ actor_id: actorId, action, entity });
}
