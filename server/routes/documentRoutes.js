import express from "express";
import * as documentController from "../controllers/documentController.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { caseDocUpload } from "../middleware/upload.middleware.js";

const router = express.Router();

// Anyone who can already see a case can add a document to it - no
// extra role restriction here, matching how the case detail page works.
router.post("/", authenticate, caseDocUpload.array("documents", 10), documentController.upload);

export default router;
