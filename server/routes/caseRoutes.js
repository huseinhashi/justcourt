import express from "express";
import * as caseController from "../controllers/caseController.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import { caseDocUpload } from "../middleware/upload.middleware.js";
import {
  caseCreateSchema,
  addLawyerToCaseSchema,
  hearingOutcomeSchema,
  caseTransferSchema,
} from "../validators/validator.js";

const router = express.Router();

// --- Filing ---
router.post(
  "/file",
  authenticate,
  requireRole("citizen", "lawyer"),
  caseDocUpload.array("documents", 10),
  validate(caseCreateSchema),
  caseController.fileCase
);
router.post(
  "/register",
  authenticate,
  requireRole("police"),
  caseDocUpload.array("documents", 10),
  validate(caseCreateSchema),
  caseController.registerCase
);

// --- Lists - these string routes must come before "/:id" below ---
router.get("/mine", authenticate, requireRole("citizen", "lawyer", "police", "judge"), caseController.listMine);
router.get("/new-filings", authenticate, requireRole("court_staff"), caseController.listNewFilings);
router.get("/", authenticate, requireRole("court_staff"), caseController.listAllForCourt);

// --- Detail ---
router.get("/:id", authenticate, caseController.getById);

// --- Status transitions ---
router.put("/:id/approve", authenticate, requireRole("court_staff"), caseController.approve);
router.put("/:id/reject", authenticate, requireRole("court_staff"), caseController.reject);
router.put(
  "/:id/transfer",
  authenticate,
  requireRole("court_staff"),
  validate(caseTransferSchema),
  caseController.transfer
);
router.put(
  "/:id/lawyer",
  authenticate,
  requireRole("citizen"),
  validate(addLawyerToCaseSchema),
  caseController.addLawyer
);
router.put(
  "/:id/judgment",
  authenticate,
  requireRole("judge"),
  caseDocUpload.single("document"),
  validate(hearingOutcomeSchema),
  caseController.issueJudgment
);
router.put("/:id/close", authenticate, requireRole("judge", "court_staff"), caseController.closeCase);

export default router;
