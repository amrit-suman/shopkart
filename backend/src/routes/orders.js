// backend/src/routes/orders.js
import { Router } from "express";
import products from "../data/inventory.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

const COOKIE_NAME = "shopkart_cart";

const orders = [];

// POST /api/orders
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

  // Validate stock before committing anything
  // Check all items first so we never partially deduct
  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);

    if (!product) {
      return next(
        new AppError(`Product ${item.productId} no longer exists`, 400),
      );
    }

    if (product.stock < item.quantity) {
      return next(
        new AppError(
          `Only ${product.stock} unit(s) of "${product.name}" left in stock`,
          400,
        ),
      );
    }
  }

  // All stock checks passed — now deduct
  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    product.stock -= item.quantity;
  }

  const order = {
    id: `ORD-${Date.now()}`,
    customer: { name, email, address },
    items: cart,
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  orders.push(order);
  res.clearCookie(COOKIE_NAME);

  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    data: order,
  });
});

// GET /api/orders
router.get("/", (req, res) => {
  res.json({ success: true, count: orders.length, data: orders });
});

export default router;
