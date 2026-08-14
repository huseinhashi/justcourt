import express from "express";
import * as courtServiceController from "../controllers/courtServiceController.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import { courtServiceSchema, activeStatusSchema } from "../validators/validator.js";

const router = express.Router();

router.get("/", authenticate, requireRole("court_admin"), courtServiceController.listMine);
router.post(
  "/",
  authenticate,
  requireRole("court_admin"),
  validate(courtServiceSchema),
  courtServiceController.create
);
router.put(
  "/:id",
  authenticate,
  requireRole("court_admin"),
  validate(courtServiceSchema),
  courtServiceController.update
);
router.put(
  "/:id/status",
  authenticate,
  requireRole("court_admin"),
  validate(activeStatusSchema),
  courtServiceController.setStatus
);

export default router;
