// frontend/src/pages/OrderSuccessPage.jsx
import { useSearchParams, useNavigate } from "react-router-dom";
import styles from "./OrderSuccessPage.module.css";

export default function OrderSuccessPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const orderId = params.get("orderId");

  return (
    <main className="container">
      <div className={styles.wrap}>
        <div className={styles.icon}>✓</div>
        <h1>Order confirmed!</h1>
        <p>
          Your order <strong>{orderId}</strong> has been placed successfully.
        </p>
        <p className={styles.sub}>You'll receive a confirmation shortly.</p>
        <button className={styles.btn} onClick={() => navigate("/")}>
          Continue shopping
        </button>
      </div>
    </main>
  );
}
