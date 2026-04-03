// frontend/src/components/layout/Navbar.jsx
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../../hooks/useCart.js";
import { useTheme } from "../../context/ThemeContext.jsx";
import styles from "./Navbar.module.css";
import { useAuth } from "../../hooks/useAuth.js";

function SunIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function Navbar() {
  const { cartCount, resetCart } = useCart();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const avatarSrc = user?.avatar
    ? user.avatar.startsWith("http")
      ? user.avatar
      : `${API_URL}${user.avatar}`
    : null;

  const handleLogout = () => {
    logout();
    navigate("/login");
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
              <button
                className={`${styles.profileBtn} ${location.pathname === "/profile" ? styles.profileBtnActive : ""}`}
                onClick={() => navigate("/profile")}
                aria-label="My profile"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={user.name}
                    className={styles.navAvatar}
                  />
                ) : (
                  <span className={styles.navAvatarFallback}>
                    {user.name[0].toUpperCase()}
                  </span>
                )}
                <span className={styles.userName}>
                  {user.name.split(" ")[0]}
                </span>
              </button>
              <button
                className={styles.authBtn}
                onClick={() => navigate("/orders")}
              >
                Orders
              </button>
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
            className={styles.themeBtn}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <MoonIcon /> : <SunIcon />}
          </button>

          <button
            className={styles.cartBtn}
            onClick={() => navigate("/cart")}
            aria-label={`Cart with ${cartCount} items`}
          >
            <CartIcon />
            {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
          </button>
          {user && (
            <>
              <span className={styles.username}>{user.username}</span>
              <button
                className={styles.logoutBtn}
                onClick={handleLogout}
                aria-label="Logout"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
