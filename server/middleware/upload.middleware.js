import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Creates a Multer instance that saves files under uploads/<subfolder>/.
// Every place that needs file uploads (lawyer verification docs, case
// documents) just calls this with its own subfolder name - the actual
// disk storage, unique filenames, and size limit are handled once, here.
export function makeUploader(subfolder) {
  const dir = path.join(__dirname, "..", "uploads", subfolder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => {
      const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, unique + path.extname(file.originalname));
    },
  });

  return multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
  });
}

// Ready-made instances for the two upload purposes the routes need -
// saves every route file from re-configuring Multer itself.
export const lawyerUpload = makeUploader("lawyer-verification");
export const caseDocUpload = makeUploader("case-documents");
