// frontend/src/components/product/ProductCard.jsx
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext.jsx";
import { formatPrice } from "../../utils/formatPrice.js";
import styles from "./ProductCard.module.css";

export default function ProductCard({ product }) {
  const { addToCart, loading } = useCart();
  const navigate = useNavigate();

  return (
    <div className={styles.card}>
      <div
        className={styles.imageWrap}
        onClick={() => navigate(`/products/${product.id}`)}
      >
        <img src={product.image} alt={product.name} />
      </div>

      <div className={styles.body}>
        <p className={styles.category}>{product.category}</p>
        <h3
          className={styles.name}
          onClick={() => navigate(`/products/${product.id}`)}
        >
          {product.name}
        </h3>

        <div className={styles.meta}>
          <span className={styles.price}>{formatPrice(product.price)}</span>
          <span className={styles.rating}>★ {product.rating}</span>
        </div>

        <button
          className={styles.addBtn}
          onClick={() => addToCart(product.id)}
          disabled={loading || product.stock === 0}
        >
          {product.stock === 0 ? "Out of stock" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
