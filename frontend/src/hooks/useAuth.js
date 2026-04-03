<<<<<<< HEAD
=======
// frontend/src/hooks/useAuth.js
>>>>>>> ui_dev
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";

export function useAuth() {
  const context = useContext(AuthContext);
<<<<<<< HEAD
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
=======
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
>>>>>>> ui_dev
  return context;
}
