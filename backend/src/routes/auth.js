// backend/src/routes/auth.js
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { AppError } from "../middleware/errorHandler.js";
import { protect } from "../middleware/auth.js";

const router = Router();

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
  );

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password)
    return next(new AppError("name, email and password are required", 400));

  if (password.length < 8)
    return next(new AppError("Password must be at least 8 characters", 400));

  try {
    // Check if email already exists
    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
      email,
    ]);
    if (existing.rows.length > 0)
      return next(new AppError("Email already registered", 409));

    // Hash password — 12 rounds is the recommended balance of speed vs security
    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, email, hashedPassword],
    );

    const user = result.rows[0];
    const token = signToken(user);

    res.status(201).json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, avatar: null, address: null, created_at: user.created_at },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password)
    return next(new AppError("email and password are required", 400));

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);

    const user = result.rows[0];

    // Use same error for both "not found" and "wrong password"
    // Never tell attackers which one failed
    if (!user || !(await bcrypt.compare(password, user.password)))
      return next(new AppError("Invalid email or password", 401));

    const token = signToken(user);

    res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar ?? null, address: user.address ?? null, created_at: user.created_at },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me — protected, returns current user
router.get("/me", protect, async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, avatar, address, created_at FROM users WHERE id = $1",
      [req.user.id],
    );
    res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
