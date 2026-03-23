// backend/src/routes/cart.js
import { Router } from "express";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const products = JSON.parse(
  readFileSync(join(__dirname, "../data/products.json"), "utf-8"),
);

const COOKIE_NAME = "shopkart_cart";
const COOKIE_OPTIONS = {
  httpOnly: true, // JS cannot read this cookie — XSS protection
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  sameSite: "lax",
};

// Helper: read cart from cookie
const getCart = (req) => {
  try {
    return req.cookies[COOKIE_NAME] ? JSON.parse(req.cookies[COOKIE_NAME]) : [];
  } catch {
    return [];
  }
};

// GET /api/cart — returns current cart with full product details
router.get("/", (req, res) => {
  const cart = getCart(req);

  // Enrich cart items with current product data (name, price, image)
  const enriched = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean); // remove any items whose product no longer exists

  const total = enriched.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  res.json({ success: true, data: { items: enriched, total } });
});

// POST /api/cart/add
router.post("/add", (req, res, next) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId) return next(new AppError("productId is required", 400));

  const product = products.find((p) => p.id === productId);
  if (!product) return next(new AppError("Product not found", 404));

  const cart = getCart(req);
  const existingIndex = cart.findIndex((item) => item.productId === productId);

  if (existingIndex >= 0) {
    // Already in cart — increase quantity
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push({ productId, quantity });
  }

  res.cookie(COOKIE_NAME, JSON.stringify(cart), COOKIE_OPTIONS);
  res.json({ success: true, message: "Item added to cart", data: cart });
});

// PATCH /api/cart/update
router.patch("/update", (req, res, next) => {
  const { productId, quantity } = req.body;

  if (!productId || quantity === undefined) {
    return next(new AppError("productId and quantity are required", 400));
  }

  let cart = getCart(req);

  if (quantity <= 0) {
    cart = cart.filter((item) => item.productId !== productId);
  } else {
    const item = cart.find((item) => item.productId === productId);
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
