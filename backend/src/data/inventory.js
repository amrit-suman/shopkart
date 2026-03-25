// backend/src/data/inventory.js
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load once at startup into a mutable array
// All routes import this same reference — mutations are shared
const products = JSON.parse(
  readFileSync(join(__dirname, "products.json"), "utf-8"),
);

export default products;
