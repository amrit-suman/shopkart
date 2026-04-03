// backend/src/routes/cart.js
import { Router } from "express";
import pool from "../config/db.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

const COOKIE_NAME = "shopkart_cart";
const COOKIE_OPTIONS = {
  httpOnly: true,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  sameSite: "lax",
};

const getCart = (req) => {
  try {
    return req.cookies[COOKIE_NAME]
      ? JSON.parse(req.cookies[COOKIE_NAME])
      : [];
  } catch {
    return [];
  }
};

// GET /api/cart
router.get("/", async (req, res, next) => {
  const cart = getCart(req);
  if (cart.length === 0)
    return res.json({ success: true, data: { items: [], total: 0 } });

  try {
    const ids = cart.map((item) => parseInt(item.productId));
    const { rows } = await pool.query(
      "SELECT * FROM products WHERE id = ANY($1::int[])",
      [ids],
    );

    const enriched = cart
      .map((item) => {
        const product = rows.find((p) => p.id === parseInt(item.productId));
        return product ? { ...item, product } : null;
      })
      .filter(Boolean);

    const total = enriched.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );

    res.json({ success: true, data: { items: enriched, total } });
  } catch (err) {
    next(err);
  }
});

// POST /api/cart/add
router.post("/add", async (req, res, next) => {
  const { productId, quantity = 1 } = req.body;
  if (!productId) return next(new AppError("productId is required", 400));

  try {
    const { rows } = await pool.query(
      "SELECT id, stock FROM products WHERE id = $1",
      [parseInt(productId)],
    );
    if (rows.length === 0) return next(new AppError("Product not found", 404));

    const product = rows[0];
    const cart = getCart(req);
    const existingIndex = cart.findIndex(
      (item) => parseInt(item.productId) === product.id,
    );

    const newQty =
      existingIndex >= 0
        ? cart[existingIndex].quantity + quantity
        : quantity;

    if (newQty > product.stock)
      return next(
        new AppError(`Only ${product.stock} unit(s) available`, 400),
      );

    if (existingIndex >= 0) {
      cart[existingIndex].quantity = newQty;
    } else {
      cart.push({ productId: product.id, quantity });
    }

    res.cookie(COOKIE_NAME, JSON.stringify(cart), COOKIE_OPTIONS);
    res.json({ success: true, message: "Item added to cart", data: cart });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/cart/update
router.patch("/update", (req, res, next) => {
  const { productId, quantity } = req.body;
  if (!productId || quantity === undefined)
    return next(new AppError("productId and quantity are required", 400));

  let cart = getCart(req);

  if (quantity <= 0) {
    cart = cart.filter((item) => parseInt(item.productId) !== parseInt(productId));
  } else {
    const item = cart.find(
      (item) => parseInt(item.productId) === parseInt(productId),
    );
    if (!item) return next(new AppError("Item not in cart", 404));
    item.quantity = quantity;
  }

  res.cookie(COOKIE_NAME, JSON.stringify(cart), COOKIE_OPTIONS);
  res.json({ success: true, message: "Cart updated", data: cart });
});

// DELETE /api/cart/clear
router.delete("/clear", (req, res) => {
  res.clearCookie(COOKIE_NAME);
  res.json({ success: true, message: "Cart cleared" });
});

export default router;
