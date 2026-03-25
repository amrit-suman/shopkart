// backend/src/routes/products.js
import { Router } from "express";
import products from "../data/inventory.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

// GET /api/products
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

// GET /api/products/categories/list
router.get("/categories/list", (req, res) => {
  const categories = [...new Set(products.map((p) => p.category))];
  res.json({ success: true, data: categories });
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

export default router;
