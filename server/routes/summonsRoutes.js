import express from "express";
import * as summonsController from "../controllers/summonsController.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import { summonsStatusSchema } from "../validators/validator.js";

const router = express.Router();

router.post("/:caseId/generate", authenticate, requireRole("court_staff"), summonsController.generate);
router.put(
  "/:id/status",
  authenticate,
  requireRole("court_staff"),
  validate(summonsStatusSchema),
  summonsController.advanceStatus
);

export default router;
