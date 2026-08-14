import express from "express";
import * as hearingController from "../controllers/hearingController.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import { hearingScheduleSchema, hearingOutcomeSchema } from "../validators/validator.js";

const router = express.Router();

router.get("/mine", authenticate, requireRole("judge"), hearingController.listMine);

router.post(
  "/",
  authenticate,
  requireRole("court_staff", "judge"),
  validate(hearingScheduleSchema),
  hearingController.schedule
);
router.put(
  "/:id/outcome",
  authenticate,
  requireRole("judge"),
  validate(hearingOutcomeSchema),
  hearingController.recordOutcome
);

export default router;
