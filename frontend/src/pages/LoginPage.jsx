<<<<<<< HEAD
import { useState } from "react";
import { useNavigate } from "react-router-dom";
=======
// frontend/src/pages/LoginPage.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
>>>>>>> ui_dev
import { useAuth } from "../hooks/useAuth.js";
import styles from "./LoginPage.module.css";

export default function LoginPage() {
<<<<<<< HEAD
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const HARDCODED_USERNAME = "amrit099";
  const HARDCODED_PASSWORD = "amrit990";
=======
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
>>>>>>> ui_dev

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
<<<<<<< HEAD

    try {
      if (isSignup) {
        // Signup validation
        if (!username || !password || !confirmPassword) {
          throw new Error("All fields are required");
        }
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match");
        }
        if (password.length < 4) {
          throw new Error("Password must be at least 4 characters");
        }
        if (username.length < 3) {
          throw new Error("Username must be at least 3 characters");
        }

        // For demo: accept any credentials for signup, but show message
        login(username);
        navigate("/");
      } else {
        // Login validation
        if (!username || !password) {
          throw new Error("Username and password are required");
        }

        // Hardcoded credentials check
        if (
          username === HARDCODED_USERNAME &&
          password === HARDCODED_PASSWORD
        ) {
          login(username);
          navigate("/");
        } else {
          throw new Error("Invalid username or password");
        }
      }
    } catch (err) {
      setError(err.message);
=======
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
>>>>>>> ui_dev
    } finally {
      setLoading(false);
    }
  };

  return (
<<<<<<< HEAD
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1>Shopkart</h1>
          <p>{isSignup ? "Create your account" : "Welcome back"}</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.field}>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={isSignup ? "Choose a username" : "Enter username"}
              disabled={loading}
              autoComplete="username"
            />
          </div>

=======
    <main className="container">
      <div className={styles.wrap}>
        <h1 className={styles.title}>Sign in</h1>

        {error && <p className={styles.error}>{error}</p>}

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="amrit@example.com"
            />
          </div>
>>>>>>> ui_dev
          <div className={styles.field}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
<<<<<<< HEAD
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isSignup ? "Create a password" : "Enter password"}
              disabled={loading}
              autoComplete="current-password"
            />
          </div>

          {isSignup && (
            <div className={styles.field}>
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                disabled={loading}
                autoComplete="current-password"
              />
            </div>
          )}

          {/* {!isSignup && (
            <p className={styles.hint}>
              Demo credentials: username: <strong>amrit</strong>, password:{" "}
              <strong>amrit</strong>
            </p>
          )} */}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? "Loading..." : isSignup ? "Sign Up" : "Log In"}
          </button>
        </form>

        <div className={styles.footer}>
          <p>
            {isSignup ? "Already have an account?" : "Don't have an account?"}
            <button
              type="button"
              onClick={() => {
                setIsSignup(!isSignup);
                setError("");
                setUsername("");
                setPassword("");
                setConfirmPassword("");
              }}
              className={styles.toggleBtn}
              disabled={loading}
            >
              {isSignup ? "Log In" : "Sign Up"}
            </button>
          </p>
        </div>
      </div>
    </div>
=======
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              placeholder="••••••••"
            />
          </div>
          <button className={styles.btn} type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className={styles.footer}>
          No account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </main>
>>>>>>> ui_dev
  );
}
