// frontend/src/context/CartContext.jsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import axios from "axios";

export const CartContext = createContext(null);

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
  withCredentials: true,
});

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  const notify = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const fetchCart = useCallback(async () => {
    try {
      const { data } = await API.get("/api/cart");
      setCartItems(data.data.items);
      setCartTotal(data.data.total);
    } catch (_err) {
      // cart fetch failing silently is acceptable on first load
    }
  }, []);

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
      throw err; // re-throw so callers can distinguish success from failure
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId) => {
    try {
      await updateQuantity(productId, 0);
      notify("Item removed");
    } catch {
      // error toast already shown by updateQuantity
    }
  };

  const clearCart = async () => {
    try {
      await API.delete("/api/cart/clear");
      setCartItems([]);
      setCartTotal(0);
    } catch (_err) {
      notify("Failed to clear cart", "error");
    }
  };

  // Instantly wipe local cart state (used on logout — no API call needed)
  const resetCart = () => {
    setCartItems([]);
    setCartTotal(0);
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
        resetCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
