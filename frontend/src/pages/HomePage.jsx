// frontend/src/pages/HomePage.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import ProductCard from "../components/product/ProductCard.jsx";
import styles from "./HomePage.module.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState("");
  const [sort, setSort] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    axios
      .get(`${API_URL}/api/products/categories/list`)
      .then((r) => setCategories(r.data.data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeCategory) params.set("category", activeCategory);
    if (sort) params.set("sort", sort);
    if (search) params.set("search", search);

    axios
      .get(`${API_URL}/api/products?${params}`)
      .then((r) => {
        setProducts(r.data.data);
        setError(null);
      })
      .catch(() => setError("Failed to load products"))
      .finally(() => setLoading(false));
  }, [activeCategory, sort, search]);

  return (
    <main className="container">
      <section className={styles.hero}>
        <h1>Everything you need, delivered.</h1>
        <input
          className={styles.search}
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      <div className={styles.controls}>
        <div className={styles.filters}>
          <button
            className={`${styles.chip} ${!activeCategory ? styles.active : ""}`}
            onClick={() => setActiveCategory("")}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`${styles.chip} ${activeCategory === cat ? styles.active : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          className={styles.sort}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="">Sort by</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </div>

      {error && <p className={styles.error}>{error}</p>}
      {loading && <p className={styles.loading}>Loading products...</p>}

      {!loading && !error && (
        <div className={styles.grid}>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </main>
  );
}
