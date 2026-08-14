import express from "express";
import * as casePartyController from "../controllers/casePartyController.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import { partyCreateSchema } from "../validators/validator.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  requireRole("court_staff", "judge", "court_admin"),
  validate(partyCreateSchema),
  casePartyController.add
);

export default router;
