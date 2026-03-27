// frontend/src/components/layout/Navbar.jsx
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../hooks/useCart.js";
import styles from "./Navbar.module.css";
import { useAuth } from "../../hooks/useAuth.js";

function CartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

export default function Navbar() {
  const { cartCount, resetCart } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    resetCart();
  };

  return (
    <nav className={styles.nav}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.brand}>
          Shopkart
        </Link>

        <div className={styles.actions}>
          {user ? (
            <>
              <span className={styles.userName}>
                Hi, {user.name.split(" ")[0]}
              </span>
              <button className={styles.authBtn} onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                className={styles.authBtn}
                onClick={() => navigate("/login")}
              >
                Sign in
              </button>
              <button
                className={styles.authBtnPrimary}
                onClick={() => navigate("/register")}
              >
                Register
              </button>
            </>
          )}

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
