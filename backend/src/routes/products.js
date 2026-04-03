// backend/src/routes/products.js
import { Router } from "express";
import pool from "../config/db.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

// GET /api/products  — filter, search, sort all handled in SQL
router.get("/", async (req, res, next) => {
  const { category, search, sort } = req.query;

  const params = [];
  const conditions = [];
  let p = 1;

  if (category) {
    conditions.push(`category = $${p++}`);
    params.push(category);
  }

  if (search) {
    conditions.push(`(name ILIKE $${p} OR description ILIKE $${p})`);
    params.push(`%${search}%`);
    p++;
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const orderMap = {
    price_asc:  "price ASC",
    price_desc: "price DESC",
    rating:     "rating DESC",
  };
  const order = `ORDER BY ${orderMap[sort] ?? "id ASC"}`;

  try {
    const { rows } = await pool.query(
      `SELECT * FROM products ${where} ${order}`,
      params,
    );
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/categories/list
router.get("/categories/list", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category",
    );
    res.json({ success: true, data: rows.map((r) => r.category) });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM products WHERE id = $1",
      [req.params.id],
    );
    if (rows.length === 0)
      return next(new AppError(`Product ${req.params.id} not found`, 404));
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
