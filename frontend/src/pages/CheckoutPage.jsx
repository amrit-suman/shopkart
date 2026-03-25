// frontend/src/pages/CheckoutPage.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../utils/formatPrice.js";
import styles from "./CheckoutPage.module.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", address: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Only redirect away if cart is empty AND no order has been placed yet
  // This prevents the race condition where clearCart() triggers this guard
  // before navigate('/order-success') completes
  useEffect(() => {
    if (cartItems.length === 0 && !orderPlaced) {
      navigate("/");
    }
  }, []); // empty deps — only runs once on mount, not on every cart change

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const { data } = await axios.post(`${API_URL}/api/orders`, form, {
        withCredentials: true,
      });

      // Mark order as placed BEFORE clearing cart
      // so the useEffect guard above doesn't fire
      setOrderPlaced(true);

      await clearCart();

      navigate(`/order-success?orderId=${data.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0 && !orderPlaced) return null;

  return (
    <main className="container">
      <h1 className={styles.title}>Checkout</h1>

      <div className={styles.layout}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <h2>Delivery details</h2>

          {error && <p className={styles.error}>{error}</p>}

          <div className={styles.field}>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Rahul Sharma"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="rahul@example.com"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="address">Delivery address</label>
            <textarea
              id="address"
              name="address"
              value={form.address}
              onChange={handleChange}
              required
              rows={3}
              placeholder="Flat 4B, Koregaon Park, Pune 411001"
            />
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={submitting}
          >
            {submitting
              ? "Placing order..."
              : `Place order · ${formatPrice(cartTotal)}`}
          </button>
        </form>

        <div className={styles.orderSummary}>
          <h2>Order summary</h2>
          {cartItems.map(({ product, quantity }) => (
            <div key={product.id} className={styles.summaryItem}>
              <span>
                {product.name} × {quantity}
              </span>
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
