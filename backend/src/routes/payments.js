// backend/src/routes/payments.js
import { Router } from "express";
import pool from "../config/db.js";
import { protect } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

// All payment routes require authentication
router.use(protect);

// GET /api/payments  — all payments for the logged-in user
router.get("/", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT p.*, o.order_ref, o.total AS order_total
       FROM payments p
       JOIN orders o ON o.id = p.order_id
       WHERE o.user_id = $1
       ORDER BY p.created_at DESC`,
      [req.user.id],
    );
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/payments/:orderId  — payment for a specific order
router.get("/:orderId", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT p.* FROM payments p
       JOIN orders o ON o.id = p.order_id
       WHERE p.order_id = $1 AND o.user_id = $2`,
      [req.params.orderId, req.user.id],
    );
    if (rows.length === 0) return next(new AppError("Payment not found", 404));
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
