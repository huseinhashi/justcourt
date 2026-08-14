import express from "express";

import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import courtRoutes from "./courtRoutes.js";
import policeStationRoutes from "./policeStationRoutes.js";
import caseRoutes from "./caseRoutes.js";
import casePartyRoutes from "./casePartyRoutes.js";
import documentRoutes from "./documentRoutes.js";
import summonsRoutes from "./summonsRoutes.js";
import hearingRoutes from "./hearingRoutes.js";
import appointmentRoutes from "./appointmentRoutes.js";
import courtServiceRoutes from "./courtServiceRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import auditRoutes from "./auditRoutes.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/courts", courtRoutes);
router.use("/police-stations", policeStationRoutes);
router.use("/cases", caseRoutes);
router.use("/case-parties", casePartyRoutes);
router.use("/documents", documentRoutes);
router.use("/summons", summonsRoutes);
router.use("/hearings", hearingRoutes);
router.use("/appointments", appointmentRoutes);
router.use("/court-services", courtServiceRoutes);
router.use("/notifications", notificationRoutes);
router.use("/audit-logs", auditRoutes);

export default router;
