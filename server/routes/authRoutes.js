import express from "express";
import * as authController from "../controllers/authController.js";
import { validate } from "../middleware/validation.middleware.js";
import { lawyerUpload } from "../middleware/upload.middleware.js";
import { loginSchema, registerCitizenSchema, registerLawyerSchema } from "../validators/validator.js";

const router = express.Router();

router.post("/login", validate(loginSchema), authController.login);
router.post("/register-citizen", validate(registerCitizenSchema), authController.registerCitizen);

// Multer runs first so it can parse the multipart body into req.body,
// then validate() checks the now-populated fields.
router.post(
  "/register-lawyer",
  lawyerUpload.array("files", 5),
  validate(registerLawyerSchema),
  authController.registerLawyer
);

export default router;
