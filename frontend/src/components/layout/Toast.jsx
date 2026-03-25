// frontend/src/components/layout/Toast.jsx
import { useCart } from "../../context/CartContext.jsx";
import styles from "./Toast.module.css";

export default function Toast() {
  const { notification } = useCart();

  if (!notification) return null;

  return (
    <div className={`${styles.toast} ${styles[notification.type]}`}>
      {notification.message}
    </div>
  );
}
