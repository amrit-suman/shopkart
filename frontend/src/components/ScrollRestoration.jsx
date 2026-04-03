// frontend/src/components/ScrollRestoration.jsx
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const savedPositions = {};

export default function ScrollRestoration() {
  const location = useLocation();
  const currentKey = useRef(location.key);

  // Tell the browser not to do its own scroll restoration (we handle it)
  useEffect(() => {
    window.history.scrollRestoration = "manual";
  }, []);

  // Continuously save scroll position for the current page key
  useEffect(() => {
    const save = () => {
      savedPositions[currentKey.current] = window.scrollY;
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, []);

  // On route change: restore or reset scroll
  useEffect(() => {
    currentKey.current = location.key;
    const saved = savedPositions[location.key];

    if (saved !== undefined) {
      // Use setTimeout so React has committed the DOM before we scroll
      const id = setTimeout(() => window.scrollTo(0, saved), 0);
      return () => clearTimeout(id);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.key]);

  return null;
}
