-- ============================================================
-- Shopkart v2 Migration
-- Run: docker exec -i shopkart-postgres psql -U shopkart_user -d shopkart < backend/src/config/migrate_v2.sql
-- ============================================================

-- Products (replaces in-memory products.json)
CREATE TABLE IF NOT EXISTS products (
  id          SERIAL        PRIMARY KEY,
  name        VARCHAR(255)  NOT NULL,
  description TEXT,
  price       INTEGER       NOT NULL CHECK (price >= 0),  -- stored in paise
  category    VARCHAR(100),
  rating      NUMERIC(3,1)  DEFAULT 0.0,
  stock       INTEGER       NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image       VARCHAR(500),
  created_at  TIMESTAMP     DEFAULT NOW()
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id          SERIAL        PRIMARY KEY,
  order_ref   VARCHAR(30)   UNIQUE NOT NULL,              -- e.g. ORD-1234567890
  user_id     INTEGER       REFERENCES users(id) ON DELETE SET NULL,
  name        VARCHAR(255)  NOT NULL,
  email       VARCHAR(255)  NOT NULL,
  address     TEXT          NOT NULL,
  total       INTEGER       NOT NULL,                     -- in paise
  status      VARCHAR(30)   DEFAULT 'confirmed',
  created_at  TIMESTAMP     DEFAULT NOW()
);

-- Order items — snapshot of product at time of purchase
CREATE TABLE IF NOT EXISTS order_items (
  id          SERIAL        PRIMARY KEY,
  order_id    INTEGER       NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id  INTEGER       REFERENCES products(id) ON DELETE SET NULL,
  name        VARCHAR(255)  NOT NULL,
  price       INTEGER       NOT NULL,
  quantity    INTEGER       NOT NULL CHECK (quantity > 0)
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
  id              SERIAL        PRIMARY KEY,
  order_id        INTEGER       NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  amount          INTEGER       NOT NULL,
  method          VARCHAR(30)   NOT NULL,   -- 'card' | 'upi' | 'cod'
  status          VARCHAR(30)   DEFAULT 'pending',  -- 'pending' | 'completed' | 'failed'
  transaction_ref VARCHAR(100),
  created_at      TIMESTAMP     DEFAULT NOW()
);

-- ── Seed products ─────────────────────────────────────────────────────────
INSERT INTO products (name, description, price, category, rating, stock, image) VALUES
  ('Wireless Noise-Cancelling Headphones', 'Premium over-ear headphones with 30-hour battery life and active noise cancellation.', 2999, 'electronics', 4.5, 15, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'),
  ('Mechanical Keyboard',                 'TKL layout with Cherry MX Brown switches. USB-C, RGB backlit.',                          4599, 'electronics', 4.8,  8, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400'),
  ('Minimalist Leather Wallet',           'Slim bifold wallet. Genuine full-grain leather, holds 6 cards.',                         799,  'accessories', 4.3, 42, 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400'),
  ('Running Shoes',                       'Lightweight with responsive foam sole. Available in sizes 6–13.',                        3499, 'footwear',    4.6, 20, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'),
  ('Stainless Steel Water Bottle',        '1L double-walled insulated bottle. Keeps cold 24h, hot 12h.',                           649,  'lifestyle',   4.7, 60, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400'),
  ('Desk Lamp with USB Charging',         'LED with 5 colour temperatures, touch dimmer, and USB-A port.',                         1299, 'lifestyle',   4.4, 30, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400'),
  ('Yoga Mat',                            '6mm thick non-slip TPE mat with carrying strap. 183 x 61cm.',                           999,  'fitness',     4.5, 25, 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400'),
  ('Ceramic Coffee Mug Set',              'Set of 2 handcrafted 350ml mugs. Microwave and dishwasher safe.',                       549,  'lifestyle',   4.2, 50, 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400')
ON CONFLICT DO NOTHING;
