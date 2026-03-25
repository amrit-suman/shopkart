// frontend/src/components/layout/Navbar.jsx
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext.jsx";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { cartCount } = useCart();
  const navigate = useNavigate();

  return (
    <nav className={styles.nav}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.brand}>
          Shopkart
        </Link>

        <div className={styles.actions}>
          <button
            className={styles.cartBtn}
            onClick={() => navigate("/cart")}
            aria-label={`Cart with ${cartCount} items`}
          >
            <CartIcon />
            {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
          </button>
        </div>
      </div>
    </nav>
  );
}

function CartIcon() {
  return (
    <svg
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  );
}
