// backend/src/server.js
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

import productRoutes from "./routes/products.js";
import cartRoutes from "./routes/cart.js";
import orderRoutes from "./routes/orders.js";
import { errorHandler } from "./middleware/errorHandler.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// --- Middleware stack ---
// Think of middleware like Apex triggers that fire before your main logic.
// Every incoming request passes through these in order, top to bottom.

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true, // allows cookies to be sent cross-origin
  }),
);

app.use(express.json()); // parses JSON request bodies
app.use(cookieParser()); // parses cookies from request headers

// --- Routes ---
// Each route file handles a slice of the API
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

// Health check — lets CI/CD and hosting platforms verify the app is alive
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// --- Global error handler — must be last ---
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
