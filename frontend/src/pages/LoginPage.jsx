import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import styles from "./LoginPage.module.css";

export default function LoginPage() {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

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
    } finally {
      setLoading(false);
    }
  };

  return (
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

          <div className={styles.field}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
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
  );
}
