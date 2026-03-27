// frontend/src/pages/CheckoutPage.jsx
import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "../hooks/useCart.js";
import { useAuth } from "../hooks/useAuth.js";
import { formatPrice } from "../utils/formatPrice.js";
import styles from "./CheckoutPage.module.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const PAYMENT_METHODS = [
  { value: "card", label: "Credit / Debit Card", icon: "💳" },
  { value: "upi",  label: "UPI",                 icon: "📱" },
  { value: "cod",  label: "Cash on Delivery",    icon: "💵" },
];

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name:    user?.name    ?? "",
    email:   user?.email   ?? "",
    address: user?.address ?? "",
  });
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [submitting, setSubmitting]       = useState(false);
  const [error, setError]                 = useState("");
  const [orderPlaced, setOrderPlaced]     = useState(false);

  if (cartItems.length === 0 && !orderPlaced)
    return <Navigate to="/" replace />;

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const placeOrder = async (extraPaymentData = {}) => {
    const { data } = await axios.post(
      `${API_URL}/api/orders`,
      { ...form, paymentMethod, ...extraPaymentData },
      { withCredentials: true },
    );
    setOrderPlaced(true);
    await clearCart();
    const { id, payment } = data.data;
    navigate(
      `/order-success?orderId=${id}&method=${payment.method}&paymentStatus=${payment.status}`,
    );
  };

  const openRazorpay = async () => {
    // Step 1: create Razorpay order on backend
    const { data } = await axios.post(
      `${API_URL}/api/razorpay/create-order`,
      { amount: cartTotal },
      { withCredentials: true },
    );
    const { razorpayOrderId, amount, currency, keyId } = data.data;

    // Step 2: open Razorpay popup
    return new Promise((resolve, reject) => {
      const options = {
        key: keyId,
        amount,
        currency,
        name: "Shopkart",
        description: "Order Payment",
        order_id: razorpayOrderId,
        prefill: {
          name: form.name,
          email: form.email,
        },
        theme: { color: "#2563eb" },
        handler(response) {
          resolve({
            razorpayPaymentId: response.razorpay_payment_id,
            razorpayOrderId:   response.razorpay_order_id,
            razorpaySignature: response.razorpay_signature,
          });
        },
        modal: {
          ondismiss() {
            reject(new Error("Payment cancelled"));
          },
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      if (paymentMethod === "cod") {
        await placeOrder();
      } else {
        const paymentData = await openRazorpay();
        await placeOrder(paymentData);
      }
    } catch (err) {
      if (err.message === "Payment cancelled") {
        setError("Payment was cancelled. Please try again.");
      } else {
        setError(err.response?.data?.error || "Failed to place order");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container">
      <h1 className={styles.title}>Checkout</h1>

      <div className={styles.layout}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <h2>Delivery details</h2>

          {error && <p className={styles.error}>{error}</p>}

          <div className={styles.field}>
            <label htmlFor="name">Full name</label>
            <input id="name" name="name" type="text" value={form.name}
              onChange={handleChange} required placeholder="Rahul Sharma" />
          </div>

          <div className={styles.field}>
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" value={form.email}
              onChange={handleChange} required placeholder="rahul@example.com" />
          </div>

          <div className={styles.field}>
            <label htmlFor="address">Delivery address</label>
            <textarea id="address" name="address" value={form.address}
              onChange={handleChange} required rows={3}
              placeholder="Flat 4B, Koregaon Park, Pune 411001" />
          </div>

          <h2 className={styles.paymentHeading}>Payment method</h2>
          <div className={styles.paymentOptions}>
            {PAYMENT_METHODS.map(({ value, label, icon }) => (
              <label
                key={value}
                className={`${styles.paymentOption} ${paymentMethod === value ? styles.paymentSelected : ""}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={value}
                  checked={paymentMethod === value}
                  onChange={() => setPaymentMethod(value)}
                  className={styles.paymentRadio}
                />
                <span className={styles.paymentIcon}>{icon}</span>
                <span className={styles.paymentLabel}>{label}</span>
              </label>
            ))}
          </div>

          <button type="submit" className={styles.submitBtn} disabled={submitting}>
            {submitting
              ? paymentMethod === "cod" ? "Placing order..." : "Opening payment..."
              : `Place order · ${formatPrice(cartTotal)}`}
          </button>
        </form>

        <div className={styles.orderSummary}>
          <h2>Order summary</h2>
          {cartItems.map(({ product, quantity }) => (
            <div key={product.id} className={styles.summaryItem}>
              <span>{product.name} × {quantity}</span>
              <span>{formatPrice(product.price * quantity)}</span>
            </div>
          ))}
          <div className={styles.summaryTotal}>
            <span>Total</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
