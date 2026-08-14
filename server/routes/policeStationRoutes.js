import express from "express";
import * as stationController from "../controllers/policeStationController.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import {
  stationCreateSchema,
  officerCreateSchema,
  officerUpdateSchema,
  activeStatusSchema,
} from "../validators/validator.js";

const router = express.Router();

router.get("/", authenticate, stationController.list);
router.get("/:id", authenticate, requireRole("super_admin"), stationController.getOne);
router.post(
  "/save",
  authenticate,
  requireRole("super_admin"),
  validate(stationCreateSchema),
  stationController.save
);
router.put(
  "/:id/status",
  authenticate,
  requireRole("super_admin"),
  validate(activeStatusSchema),
  stationController.setStatus
);
router.post(
  "/officers",
  authenticate,
  requireRole("super_admin"),
  validate(officerCreateSchema),
  stationController.addOfficer
);
router.put(
  "/officers/:id",
  authenticate,
  requireRole("super_admin"),
  validate(officerUpdateSchema),
  stationController.updateOfficer
);
router.put(
  "/officers/:id/status",
  authenticate,
  requireRole("super_admin"),
  validate(activeStatusSchema),
  stationController.setOfficerStatus
);

export default router;
