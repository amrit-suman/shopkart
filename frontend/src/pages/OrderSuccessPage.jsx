// frontend/src/pages/OrderSuccessPage.jsx
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import styles from "./OrderSuccessPage.module.css";

const METHOD_LABELS = {
  card: "💳 Credit / Debit Card",
  upi:  "📱 UPI",
  cod:  "💵 Cash on Delivery",
};

export default function OrderSuccessPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const orderId       = params.get("orderId");
  const method        = params.get("method");
  const paymentStatus = params.get("paymentStatus");

  return (
    <main className="container">
      <div className={styles.wrap}>
        <div className={styles.icon}>✓</div>
        <h1>Order confirmed!</h1>
        <p>Your order <strong>{orderId}</strong> has been placed successfully.</p>

        <div className={styles.details}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Payment method</span>
            <span>{METHOD_LABELS[method] ?? method}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Payment status</span>
            <span className={`${styles.badge} ${paymentStatus === "completed" ? styles.badgeSuccess : styles.badgePending}`}>
              {paymentStatus === "completed" ? "Paid" : "Pay on delivery"}
            </span>
          </div>
        </div>

        <p className={styles.sub}>
          {paymentStatus === "cod"
            ? "Please keep the exact amount ready at delivery."
            : "A confirmation has been recorded for your order."}
        </p>

        <div className={styles.actions}>
          <Link to="/orders" className={styles.ordersLink}>View my orders</Link>
          <button className={styles.btn} onClick={() => navigate("/")}>
            Continue shopping
          </button>
        </div>
      </div>
    </main>
  );
}
