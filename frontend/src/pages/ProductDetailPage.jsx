// frontend/src/pages/ProductDetailPage.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../utils/formatPrice.js";
import styles from "./ProductDetailPage.module.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, loading } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_URL}/api/products/${id}`)
      .then((r) => setProduct(r.data.data))
      .catch(() => navigate("/"))
      .finally(() => setFetching(false));
  }, [id, navigate]);

  if (fetching) return <p className={styles.loading}>Loading...</p>;
  if (!product) return null;

  return (
    <main className="container">
      <button className={styles.back} onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className={styles.layout}>
        <div className={styles.imageWrap}>
          <img src={product.image} alt={product.name} />
        </div>

        <div className={styles.info}>
          <p className={styles.category}>{product.category}</p>
          <h1 className={styles.name}>{product.name}</h1>
          <p className={styles.description}>{product.description}</p>

          <div className={styles.meta}>
            <span className={styles.price}>{formatPrice(product.price)}</span>
            <span className={styles.rating}>★ {product.rating}</span>
            <span className={styles.stock}>
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </span>
          </div>

          <div className={styles.qtyRow}>
            <label>Quantity</label>
            <div className={styles.qtyControl}>
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}>
                −
              </button>
              <span>{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
              >
                +
              </button>
            </div>
          </div>

          <button
            className={styles.addBtn}
            disabled={loading || product.stock === 0}
            onClick={() => addToCart(product.id, qty)}
          >
            {product.stock === 0 ? "Out of stock" : "Add to cart"}
          </button>
        </div>
      </div>
    </main>
  );
}
