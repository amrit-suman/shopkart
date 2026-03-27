// frontend/src/pages/CartPage.jsx
import { useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart.js";
import { formatPrice } from "../utils/formatPrice.js";
import styles from "./CartPage.module.css";

export default function CartPage() {
  const { cartItems, cartTotal, loading, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <main className="container">
        <div className={styles.empty}>
          <p>Your cart is empty.</p>
          <button className={styles.shopBtn} onClick={() => navigate("/")}>
            Browse products
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <h1 className={styles.title}>Your cart</h1>

      <div className={styles.layout}>
        <div className={styles.items}>
          {cartItems.map(({ product, quantity }) => (
            <div key={product.id} className={styles.item}>
              <img src={product.image} alt={product.name} />

              <div className={styles.itemInfo}>
                <p className={styles.itemName}>{product.name}</p>
                <p className={styles.itemPrice}>{formatPrice(product.price)}</p>
              </div>

              <div className={styles.qtyControl}>
                <button
                  onClick={() => updateQuantity(product.id, quantity - 1)}
                  disabled={loading}
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  onClick={() => updateQuantity(product.id, quantity + 1)}
                  disabled={loading}
                >
                  +
                </button>
              </div>

              <p className={styles.lineTotal}>
                {formatPrice(product.price * quantity)}
              </p>

              <button
                className={styles.remove}
                onClick={() => removeFromCart(product.id)}
                disabled={loading}
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className={styles.summary}>
          <h2>Order summary</h2>
          <div className={styles.summaryRow}>
            <span>Subtotal</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Shipping</span>
            <span className={styles.free}>Free</span>
          </div>
          <div className={`${styles.summaryRow} ${styles.total}`}>
            <span>Total</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>
          <button
            className={styles.checkoutBtn}
            onClick={() => navigate("/checkout")}
          >
            Proceed to checkout
          </button>
        </div>
      </div>
    </main>
  );
}
