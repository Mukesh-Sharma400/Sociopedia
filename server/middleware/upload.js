import { randomUUID } from "crypto";
import { unlink } from "fs/promises";
import { fileURLToPath } from "url";
import multer from "multer";

export const ASSETS_DIR = fileURLToPath(
  new URL("../public/assets", import.meta.url)
);

const EXTENSIONS = { "image/jpeg": ".jpeg", "image/png": ".png" };

// Names are generated so that an upload can't overwrite another file, and the
// extension comes from the allowed types so that only images are ever served.
export const upload = multer({
  storage: multer.diskStorage({
    destination: ASSETS_DIR,
    filename: (req, file, cb) =>
      cb(null, `upload-${randomUUID()}${EXTENSIONS[file.mimetype]}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (EXTENSIONS[file.mimetype]) return cb(null, true);
    const error = new Error("Only JPEG and PNG images are allowed.");
    error.status = 400;
    cb(error);
  },
});

/* Deletes the file of a request that failed after the upload */
export const discardUpload = async (req) => {
  if (req.file) await unlink(req.file.path).catch(() => {});
};
