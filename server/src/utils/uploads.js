import crypto from "crypto";
import fs from "fs";
import path from "path";
import multer from "multer";
import { config } from "../config.js";

/** Only these raster formats are accepted — no SVG, no HTML, no surprises. */
const ALLOWED = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export function ensureUploadDirs() {
  for (const dir of ["posts", "avatars"]) {
    fs.mkdirSync(path.join(config.uploadsDir, dir), { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, path.join(config.uploadsDir, _file.fieldname === "avatar" ? "avatars" : "posts"));
  },
  filename(_req, file, cb) {
    // Random name: no user-controlled paths, no guessing of other uploads.
    const ext = ALLOWED[file.mimetype];
    cb(null, `${crypto.randomBytes(16).toString("hex")}${ext}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: config.maxUploadBytes, files: 1 },
  fileFilter(_req, file, cb) {
    if (ALLOWED[file.mimetype]) return cb(null, true);
    cb(Object.assign(new Error("Only JPEG, PNG, WebP or GIF images are allowed"), { status: 400 }));
  },
});

/** Delete a previously stored upload (best effort). Path is relative to the uploads root. */
export function removeUpload(relativePath) {
  if (!relativePath) return;
  const abs = path.join(config.uploadsDir, relativePath.replace(/^\/+/, ""));
  if (!abs.startsWith(config.uploadsDir)) return; // never escape the uploads dir
  fs.promises.unlink(abs).catch(() => {});
}
