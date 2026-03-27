// backend/src/middleware/auth.js
import jwt from "jsonwebtoken";
import { AppError } from "./errorHandler.js";

export const protect = (req, res, next) => {
  // JWT comes in the Authorization header as: Bearer <token>
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("Not authenticated. Please log in.", 401));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, name } available in all protected routes
    next();
  } catch (_err) {
    return next(
      new AppError("Invalid or expired token. Please log in again.", 401),
    );
  }
};
