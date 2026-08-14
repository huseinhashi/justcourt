import express from "express";
import * as auditController from "../controllers/auditController.js";
import { authenticate, requireRole } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", authenticate, requireRole("super_admin"), auditController.list);

export default router;
