// backend/src/config/db.js
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "shopkart",
  user: process.env.DB_USER || "shopkart_user",
  password: process.env.DB_PASSWORD || "shopkart_pass",
});

pool.on("connect", () => {
  console.log("Connected to PostgreSQL");
});

pool.on("error", (err) => {
  console.error("Postgres error:", err.message);
});

export default pool;
