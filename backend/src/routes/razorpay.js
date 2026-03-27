// backend/src/routes/razorpay.js
import { Router } from "express";
import Razorpay from "razorpay";
import { protect } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";

const router = Router();

const getRazorpayInstance = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new AppError("Razorpay keys not configured", 500);
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// POST /api/razorpay/create-order
// Creates a Razorpay order; frontend uses this to open the payment popup
router.post("/create-order", protect, async (req, res, next) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0)
      return next(new AppError("amount is required", 400));

    const razorpay = getRazorpayInstance();

    const order = await razorpay.orders.create({
      amount: Math.round(amount), // amount is already in paise (DB stores prices in paise)
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
    });

    res.json({
      success: true,
      data: {
        razorpayOrderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
