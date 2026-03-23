// backend/src/routes/products.js
import { Router } from "express";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

// Resolve path to products.json relative to this file
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const productsPath = join(__dirname, "../data/products.json");

// Load products once at startup — no DB query needed
const products = JSON.parse(readFileSync(productsPath, "utf-8"));

// GET /api/products
// Supports: ?category=electronics  ?search=keyboard  ?sort=price_asc
router.get("/", (req, res) => {
  const { category, search, sort } = req.query;
  let result = [...products];

  if (category) {
    result = result.filter((p) => p.category === category);
  }

  if (search) {
    const term = search.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term),
    );
  }

  if (sort === "price_asc") result.sort((a, b) => a.price - b.price);
  if (sort === "price_desc") result.sort((a, b) => b.price - a.price);
  if (sort === "rating") result.sort((a, b) => b.rating - a.rating);

  res.json({ success: true, count: result.length, data: result });
});

// GET /api/products/:id
router.get("/:id", (req, res, next) => {
  const product = products.find((p) => p.id === req.params.id);

  if (!product) {
    return next(
      new AppError(`Product with id ${req.params.id} not found`, 404),
    );
  }

  res.json({ success: true, data: product });
});

// GET /api/products/categories/list
router.get("/categories/list", (req, res) => {
  const categories = [...new Set(products.map((p) => p.category))];
  res.json({ success: true, data: categories });
});

export default router;
