// frontend/src/pages/ProductDetailPage.jsx
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart.js";
import { formatPrice } from "../utils/formatPrice.js";
import { useFetch } from "../hooks/useFetch.js";
import styles from "./ProductDetailPage.module.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, loading } = useCart();
  const [qty, setQty] = useState(1);

  const {
    data,
    loading: fetching,
    refetch,
  } = useFetch(`${API_URL}/api/products/${id}`);

  const product = data?.data;

  const handleAddToCart = async () => {
    await addToCart(product.id, qty);
    refetch();
  };

  if (fetching) return <p className={styles.loading}>Loading...</p>;
  if (!product) return null;

  const outOfStock = product.stock === 0;
  const safeQty = Math.min(qty, Math.max(1, product.stock));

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
            <span
              className={`${styles.stock} ${outOfStock ? styles.stockOut : ""}`}
            >
              {outOfStock ? "Out of stock" : `${product.stock} in stock`}
            </span>
          </div>

          {!outOfStock && (
            <div className={styles.qtyRow}>
              <label>Quantity</label>
              <div className={styles.qtyControl}>
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={safeQty <= 1}
                >
                  −
                </button>
                <span>{safeQty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  disabled={safeQty >= product.stock}
                >
                  +
                </button>
              </div>
              <span className={styles.qtyHint}>max {product.stock}</span>
            </div>
          )}

          <button
            className={styles.addBtn}
            disabled={loading || outOfStock}
            onClick={handleAddToCart}
          >
            {outOfStock ? "Out of stock" : "Add to cart"}
          </button>
        </div>
      </div>
    </main>
  );
}
