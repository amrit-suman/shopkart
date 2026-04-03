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

-- Products are seeded via: npm run seed (backend/src/config/seed.js)
-- This fetches 194 products from DummyJSON and populates this table.
