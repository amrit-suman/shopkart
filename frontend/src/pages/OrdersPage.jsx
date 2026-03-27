// frontend/src/pages/OrdersPage.jsx
import { useNavigate } from "react-router-dom";
import { useFetch } from "../hooks/useFetch.js";
import { formatPrice } from "../utils/formatPrice.js";
import styles from "./OrdersPage.module.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const METHOD_LABELS = {
  card: "💳 Credit / Debit Card",
  upi:  "📱 UPI",
  cod:  "💵 Cash on Delivery",
};

function formatDateTime(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
}

export default function OrdersPage() {
  const navigate = useNavigate();
  const { data, loading, error } = useFetch(`${API_URL}/api/orders`);
  const orders = data?.data ?? [];

  if (loading)
    return <main className="container"><p className={styles.msg}>Loading orders…</p></main>;

  if (error)
    return <main className="container"><p className={styles.msgError}>Failed to load orders.</p></main>;

  return (
    <main className="container">
      <h1 className={styles.title}>My Orders</h1>

      {orders.length === 0 ? (
        <div className={styles.empty}>
          <p>You haven't placed any orders yet.</p>
          <button className={styles.shopBtn} onClick={() => navigate("/")}>
            Browse products
          </button>
        </div>
      ) : (
        <div className={styles.list}>
          {orders.map((order) => (
            <div key={order.id} className={styles.card}>

              {/* ── Header ── */}
              <div className={styles.cardHeader}>
                <div>
                  <p className={styles.ref}>{order.order_ref}</p>
                  <p className={styles.date}>{formatDateTime(order.created_at)}</p>
                </div>
                <div className={styles.headerRight}>
                  <span className={styles.total}>{formatPrice(order.total)}</span>
                  <span className={`${styles.statusBadge} ${styles[`status_${order.status}`]}`}>
                    {order.status}
                  </span>
                </div>
              </div>

              {/* ── Items ── */}
              <div className={styles.items}>
                {order.items.map((item) => (
                  <div key={item.id} className={styles.item}>
                    <div className={styles.itemImg}>
                      {item.image
                        ? <img src={item.image} alt={item.name} />
                        : <span className={styles.itemImgFallback}>📦</span>
                      }
                    </div>
                    <span className={styles.itemName}>{item.name}</span>
                    <span className={styles.itemMeta}>
                      {formatPrice(item.price)} × {item.quantity}
                    </span>
                    <span className={styles.itemTotal}>
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* ── Transaction details ── */}
              <div className={styles.txn}>
                <p className={styles.txnTitle}>Transaction details</p>
                <div className={styles.txnGrid}>
                  <span className={styles.txnLabel}>Payment method</span>
                  <span>{METHOD_LABELS[order.payment?.method] ?? order.payment?.method}</span>

                  <span className={styles.txnLabel}>Payment status</span>
                  <span
                    className={`${styles.payBadge} ${
                      order.payment?.status === "completed"
                        ? styles.payBadgeSuccess
                        : styles.payBadgePending
                    }`}
                  >
                    {order.payment?.status === "completed" ? "Paid" : "Pay on delivery"}
                  </span>

                  {order.payment?.transaction_ref && (
                    <>
                      <span className={styles.txnLabel}>Transaction ID</span>
                      <span className={styles.txnRef}>{order.payment.transaction_ref}</span>
                    </>
                  )}

                  {order.payment?.paid_at && (
                    <>
                      <span className={styles.txnLabel}>Paid at</span>
                      <span>{formatDateTime(order.payment.paid_at)}</span>
                    </>
                  )}

                  <span className={styles.txnLabel}>Amount charged</span>
                  <span className={styles.txnAmount}>{formatPrice(order.payment?.amount ?? order.total)}</span>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </main>
  );
}
