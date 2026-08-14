import express from "express";
import * as courtController from "../controllers/courtController.js";
import * as courtHoursController from "../controllers/courtHoursController.js";
import * as courtServiceController from "../controllers/courtServiceController.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import {
  courtCreateSchema,
  activeStatusSchema,
  courtAdminCreateSchema,
  courtAdminUpdateSchema,
  courtHoursSaveSchema,
  courtClosureSchema,
} from "../validators/validator.js";

const router = express.Router();

router.get("/", authenticate, courtController.list);
router.get("/mine", authenticate, requireRole("court_admin"), courtController.getMine);
router.get("/mine/hours", authenticate, requireRole("court_admin"), courtHoursController.getHours);
router.put(
  "/mine/hours",
  authenticate,
  requireRole("court_admin"),
  validate(courtHoursSaveSchema),
  courtHoursController.saveHours
);
router.post(
  "/mine/closures",
  authenticate,
  requireRole("court_admin"),
  validate(courtClosureSchema),
  courtHoursController.addClosure
);
router.delete(
  "/mine/closures/:id",
  authenticate,
  requireRole("court_admin"),
  courtHoursController.removeClosure
);

router.get("/:id/services", authenticate, courtServiceController.listPublic);
router.get("/:id/slots", authenticate, courtHoursController.listSlots);

router.get("/:id", authenticate, requireRole("super_admin"), courtController.getOne);

router.post("/save", authenticate, requireRole("super_admin"), validate(courtCreateSchema), courtController.save);
router.put(
  "/:id/status",
  authenticate,
  requireRole("super_admin"),
  validate(activeStatusSchema),
  courtController.setStatus
);

router.post(
  "/:id/admins",
  authenticate,
  requireRole("super_admin"),
  validate(courtAdminCreateSchema.omit({ court_id: true })),
  (req, res, next) => {
    req.validatedData = { ...req.validatedData, court_id: Number(req.params.id) };
    next();
  },
  courtController.createAdmin
);
router.put(
  "/:id/admins/:adminId",
  authenticate,
  requireRole("super_admin"),
  validate(courtAdminUpdateSchema),
  courtController.updateAdmin
);
router.put(
  "/:id/admins/:adminId/status",
  authenticate,
  requireRole("super_admin"),
  validate(activeStatusSchema),
  courtController.setAdminStatus
);

export default router;
