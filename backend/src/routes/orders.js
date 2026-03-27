// backend/src/routes/orders.js
import { Router } from "express";
import pool from "../config/db.js";
import { protect } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();
const COOKIE_NAME = "shopkart_cart";

const getCart = (req) => {
  try {
    return req.cookies[COOKIE_NAME]
      ? JSON.parse(req.cookies[COOKIE_NAME])
      : [];
  } catch {
    return [];
  }
};

// POST /api/orders  — place an order (requires login)
router.post("/", protect, async (req, res, next) => {
  const { name, email, address, paymentMethod } = req.body;

  if (!name || !email || !address)
    return next(new AppError("name, email, and address are required", 400));

  const validMethods = ["card", "upi", "cod"];
  if (!paymentMethod || !validMethods.includes(paymentMethod))
    return next(new AppError("paymentMethod must be card, upi, or cod", 400));

  const cart = getCart(req);
  if (cart.length === 0) return next(new AppError("Cart is empty", 400));

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Lock product rows to prevent overselling
    const ids = cart.map((item) => parseInt(item.productId));
    const { rows: productRows } = await client.query(
      "SELECT * FROM products WHERE id = ANY($1::int[]) FOR UPDATE",
      [ids],
    );

    // Validate every item before touching anything
    for (const item of cart) {
      const product = productRows.find(
        (p) => p.id === parseInt(item.productId),
      );
      if (!product)
        throw new AppError(`Product ${item.productId} no longer exists`, 400);
      if (product.stock < item.quantity)
        throw new AppError(
          `Only ${product.stock} unit(s) of "${product.name}" left in stock`,
          400,
        );
    }

    // Calculate total
    const total = cart.reduce((sum, item) => {
      const p = productRows.find((p) => p.id === parseInt(item.productId));
      return sum + p.price * item.quantity;
    }, 0);

    // Create order
    const orderRef = `ORD-${Date.now()}`;
    const { rows: orderRows } = await client.query(
      `INSERT INTO orders (order_ref, user_id, name, email, address, total)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [orderRef, req.user.id, name, email, address, total],
    );
    const order = orderRows[0];

    // Insert order items + deduct stock
    for (const item of cart) {
      const product = productRows.find(
        (p) => p.id === parseInt(item.productId),
      );
      await client.query(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, product.id, product.name, product.price, item.quantity],
      );
      await client.query(
        "UPDATE products SET stock = stock - $1 WHERE id = $2",
        [item.quantity, product.id],
      );
    }

    // Create payment record — COD stays pending, card/UPI simulated as completed
    const paymentStatus = paymentMethod === "cod" ? "pending" : "completed";
    const transactionRef =
      paymentMethod !== "cod" ? `TXN-${Date.now()}` : null;

    const { rows: paymentRows } = await client.query(
      `INSERT INTO payments (order_id, amount, method, status, transaction_ref)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [order.id, total, paymentMethod, paymentStatus, transactionRef],
    );

    await client.query("COMMIT");
    res.clearCookie(COOKIE_NAME);

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: {
        id: order.order_ref,
        orderId: order.id,
        total: order.total,
        status: order.status,
        payment: paymentRows[0],
        createdAt: order.created_at,
      },
    });
  } catch (err) {
    await client.query("ROLLBACK");
    next(err);
  } finally {
    client.release();
  }
});

// GET /api/orders  — logged-in user's order history
router.get("/", protect, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT
         o.id, o.order_ref, o.name, o.email, o.address,
         o.total, o.status, o.created_at,
         json_agg(
           json_build_object(
             'id',         oi.id,
             'product_id', oi.product_id,
             'name',       oi.name,
             'price',      oi.price,
             'quantity',   oi.quantity
           ) ORDER BY oi.id
         ) AS items,
         json_build_object(
           'method',          p.method,
           'status',          p.status,
           'transaction_ref', p.transaction_ref
         ) AS payment
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN payments p ON p.order_id = o.id
       WHERE o.user_id = $1
       GROUP BY o.id, p.method, p.status, p.transaction_ref
       ORDER BY o.created_at DESC`,
      [req.user.id],
    );
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:ref  — single order detail
router.get("/:ref", protect, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT
         o.id, o.order_ref, o.name, o.email, o.address,
         o.total, o.status, o.created_at,
         json_agg(
           json_build_object(
             'id',         oi.id,
             'product_id', oi.product_id,
             'name',       oi.name,
             'price',      oi.price,
             'quantity',   oi.quantity
           ) ORDER BY oi.id
         ) AS items,
         json_build_object(
           'method',          p.method,
           'status',          p.status,
           'transaction_ref', p.transaction_ref
         ) AS payment
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN payments p ON p.order_id = o.id
       WHERE o.order_ref = $1 AND o.user_id = $2
       GROUP BY o.id, p.method, p.status, p.transaction_ref`,
      [req.params.ref, req.user.id],
    );
    if (rows.length === 0) return next(new AppError("Order not found", 404));
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
