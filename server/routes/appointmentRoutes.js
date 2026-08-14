import express from "express";
import * as appointmentController from "../controllers/appointmentController.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import { appointmentCheckoutSchema } from "../validators/validator.js";

const router = express.Router();

router.post(
  "/checkout",
  authenticate,
  requireRole("citizen"),
  validate(appointmentCheckoutSchema),
  appointmentController.checkout
);
router.get("/mine", authenticate, requireRole("citizen"), appointmentController.listMine);
router.get("/", authenticate, requireRole("court_staff"), appointmentController.listForCourt);
router.get("/:id", authenticate, requireRole("court_staff"), appointmentController.getOne);
router.put("/:id/complete", authenticate, requireRole("court_staff"), appointmentController.complete);

export default router;
