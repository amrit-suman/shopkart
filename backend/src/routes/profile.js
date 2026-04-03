// backend/src/routes/profile.js
import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import pool from "../config/db.js";
import { protect } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, "..", "..", "uploads", "avatars");

// Ensure uploads directory exists on startup
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `user-${req.user.id}-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 }, // 3 MB hard limit
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    cb(new AppError("Only image files are allowed", 400));
  },
});

const router = Router();

// All profile routes require authentication
router.use(protect);

// GET /api/profile
router.get("/", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, name, email, avatar, address, created_at FROM users WHERE id = $1",
      [req.user.id],
    );
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/profile — update name and address
router.put("/", async (req, res, next) => {
  const { name, address } = req.body;

  if (!name || !name.trim())
    return next(new AppError("Name is required", 400));

  try {
    const { rows } = await pool.query(
      `UPDATE users
          SET name = $1, address = $2
        WHERE id = $3
        RETURNING id, name, email, avatar, address`,
      [name.trim(), address ?? null, req.user.id],
    );
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    next(err);
  }
});

// POST /api/profile/avatar — upload profile photo
router.post("/avatar", upload.single("avatar"), async (req, res, next) => {
  if (!req.file) return next(new AppError("No file uploaded", 400));

  // Delete old avatar file if it exists
  try {
    const { rows } = await pool.query(
      "SELECT avatar FROM users WHERE id = $1",
      [req.user.id],
    );
    const oldAvatar = rows[0]?.avatar;
    if (oldAvatar) {
      const oldPath = path.join(
        __dirname,
        "..",
        "..",
        oldAvatar.replace(/^\//, ""),
      );
      fs.unlink(oldPath, () => {}); // best-effort, ignore errors
    }
  } catch (_) {
    // non-critical
  }

  const avatarPath = `/uploads/avatars/${req.file.filename}`;

  try {
    const { rows } = await pool.query(
      `UPDATE users SET avatar = $1 WHERE id = $2
       RETURNING id, name, email, avatar, address`,
      [avatarPath, req.user.id],
    );
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
