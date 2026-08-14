import express from "express";
import * as userController from "../controllers/userController.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import { validate, validatePartial } from "../middleware/validation.middleware.js";
import {
  userUpdateSchema,
  staffCreateSchema,
  staffUpdateSchema,
  lawyerApprovalSchema,
  lawyerCreateSchema,
  lawyerUpdateSchema,
  activeStatusSchema,
} from "../validators/validator.js";

const router = express.Router();

router.get("/me", authenticate, userController.getProfile);
router.put("/me", authenticate, validatePartial(userUpdateSchema), userController.updateProfile);

router.get(
  "/lawyers/approved",
  authenticate,
  requireRole("citizen", "lawyer", "court_staff", "judge", "court_admin", "super_admin"),
  userController.listApprovedLawyers
);
router.get("/citizens", authenticate, requireRole("lawyer"), userController.listCitizens);

router.post(
  "/staff",
  authenticate,
  requireRole("court_admin"),
  validate(staffCreateSchema),
  userController.createStaffOrJudge
);
router.get("/staff", authenticate, requireRole("court_admin"), userController.listStaffAndJudges);
router.get(
  "/judges",
  authenticate,
  requireRole("court_staff", "court_admin", "judge"),
  userController.listJudges
);
router.put(
  "/staff/:id",
  authenticate,
  requireRole("court_admin"),
  validate(staffUpdateSchema),
  userController.updateStaffOrJudge
);
router.put(
  "/staff/:id/status",
  authenticate,
  requireRole("court_admin"),
  validate(activeStatusSchema),
  userController.setStaffStatus
);

router.get("/lawyers", authenticate, requireRole("super_admin"), userController.listLawyers);
router.post(
  "/lawyers",
  authenticate,
  requireRole("super_admin"),
  validate(lawyerCreateSchema),
  userController.createLawyer
);
router.get("/lawyers/:id", authenticate, requireRole("super_admin"), userController.getLawyer);
router.put(
  "/lawyers/:id",
  authenticate,
  requireRole("super_admin"),
  validate(lawyerUpdateSchema),
  userController.updateLawyer
);
router.put(
  "/lawyers/:id/approval",
  authenticate,
  requireRole("super_admin"),
  validate(lawyerApprovalSchema),
  userController.setLawyerApproval
);
router.put(
  "/lawyers/:id/status",
  authenticate,
  requireRole("super_admin"),
  validate(activeStatusSchema),
  userController.setLawyerActive
);

export default router;
