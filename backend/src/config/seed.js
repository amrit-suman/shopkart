// backend/src/config/seed.js
// Fetches all products from DummyJSON and seeds the products table.
// Run: npm run seed (from the backend/ directory)

import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import pool from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", "..", ".env") });

const DUMMYJSON_URL = "https://dummyjson.com/products?limit=194&skip=0&select=title,description,price,category,rating,stock,thumbnail,images";

async function seed() {
  console.log("Fetching products from DummyJSON…");

  const res = await fetch(DUMMYJSON_URL);
  if (!res.ok) throw new Error(`DummyJSON fetch failed: ${res.status}`);
  const { products } = await res.json();
  console.log(`Fetched ${products.length} products.`);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Clear existing products (cascades to order_items via ON DELETE SET NULL)
    await client.query("TRUNCATE products RESTART IDENTITY CASCADE");

    for (const p of products) {
      // DummyJSON prices are in USD — treat value as INR and store in paise
      const priceInPaise = Math.round(p.price * 100);

      await client.query(
        `INSERT INTO products (name, description, price, category, rating, stock, image)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          p.title,
          p.description,
          priceInPaise,
          p.category,
          parseFloat(p.rating.toFixed(1)),
          p.stock,
          p.images?.[0] ?? p.thumbnail,
        ],
      );
    }

    await client.query("COMMIT");
    console.log(`Seeded ${products.length} products successfully.`);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
