import express from "express";
import * as notificationController from "../controllers/notificationController.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", authenticate, notificationController.listMine);
router.put("/read-all", authenticate, notificationController.markAllRead);
router.put("/:id/read", authenticate, notificationController.markRead);

export default router;
