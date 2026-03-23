// backend/src/routes/orders.js
import { Router } from "express";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

const COOKIE_NAME = "shopkart_cart";
const COOKIE_OPTIONS = {
  httpOnly: true,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  sameSite: "lax",
};

// In-memory order store — resets on server restart (no DB)
// In production you'd write this to a database
const orders = [];

// POST /api/orders — place an order from current cart
router.post("/", (req, res, next) => {
  const { name, email, address } = req.body;

  if (!name || !email || !address) {
    return next(new AppError("name, email, and address are required", 400));
  }

  let cart;
  try {
    cart = req.cookies[COOKIE_NAME] ? JSON.parse(req.cookies[COOKIE_NAME]) : [];
  } catch {
    cart = [];
  }

  if (cart.length === 0) {
    return next(new AppError("Cart is empty", 400));
  }

  const order = {
    id: `ORD-${Date.now()}`,
    customer: { name, email, address },
    items: cart,
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  orders.push(order);

  // Clear the cart cookie after successful order
  res.clearCookie(COOKIE_NAME);

  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    data: order,
  });
});

// GET /api/orders — list all orders (for demo purposes)
router.get("/", (req, res) => {
  res.json({ success: true, count: orders.length, data: orders });
});

export default router;
