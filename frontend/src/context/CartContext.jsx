// frontend/src/context/CartContext.jsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import axios from "axios";

const CartContext = createContext(null);

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
  withCredentials: true, // CRITICAL — sends cookies with every request
});

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Show a temporary toast notification
  const notify = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Fetch current cart from backend (reads cookie)
  const fetchCart = useCallback(async () => {
    try {
      const { data } = await API.get("/api/cart");
      setCartItems(data.data.items);
      setCartTotal(data.data.total);
    } catch (err) {
      console.error("Failed to fetch cart:", err);
    }
  }, []);

  // Load cart on first render
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    setLoading(true);
    try {
      await API.post("/api/cart/add", { productId, quantity });
      await fetchCart();
      notify("Item added to cart");
    } catch (err) {
      notify(err.response?.data?.error || "Failed to add item", "error");
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    setLoading(true);
    try {
      await API.patch("/api/cart/update", { productId, quantity });
      await fetchCart();
    } catch (err) {
      notify(err.response?.data?.error || "Failed to update cart", "error");
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId) => {
    await updateQuantity(productId, 0);
    notify("Item removed");
  };

  const clearCart = async () => {
    try {
      await API.delete("/api/cart/clear");
      setCartItems([]);
      setCartTotal(0);
    } catch (err) {
      notify("Failed to clear cart", "error");
    }
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartTotal,
        cartCount,
        loading,
        notification,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Custom hook — components call useCart() instead of useContext(CartContext)
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
