# Shopkart

A full-stack e-commerce web application built with React and Node.js. Users can browse products, manage a cart, place orders, and maintain a personal profile with photo upload.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Folder Structure](#folder-structure)
- [Data Flow Diagrams](#data-flow-diagrams)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Frontend Pages & Components](#frontend-pages--components)
- [State Management](#state-management)
- [Setup & Running Locally](#setup--running-locally)
- [Environment Variables](#environment-variables)
- [Key Design Decisions](#key-design-decisions)
- [Known Limitations](#known-limitations)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router v7, Axios, CSS Modules |
| Backend | Node.js (ESM), Express v5 |
| Database | PostgreSQL 16 (via `pg` pool) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| File Upload | Multer (disk storage) |
| Cart Persistence | HTTP-only cookies |
| Dev tooling | Vite HMR, nodemon, ESLint 9 |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                          BROWSER (localhost:5173)                    │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                        React App                              │   │
│  │                                                               │   │
│  │   BrowserRouter                                               │   │
│  │   └── AuthProvider  (JWT · localStorage)                      │   │
│  │       └── CartProvider  (cookie-backed cart state)            │   │
│  │           ├── Navbar  (brand · auth buttons · cart icon)      │   │
│  │           ├── Toast   (global notifications)                  │   │
│  │           └── Routes                                          │   │
│  │               ├── /                  HomePage                 │   │
│  │               ├── /products/:id      ProductDetailPage        │   │
│  │               ├── /cart              CartPage                 │   │
│  │               ├── /checkout     *    CheckoutPage             │   │
│  │               ├── /order-success *   OrderSuccessPage         │   │
│  │               ├── /profile      *    ProfilePage              │   │
│  │               ├── /login             LoginPage                │   │
│  │               └── /register          RegisterPage             │   │
│  │                                                               │   │
│  │   * = ProtectedRoute (redirects to /login if not authed)      │   │
│  └──────────────────────────────────────────────────────────────┘   │
│                │  HTTP/JSON + cookies (Axios)                        │
└────────────────┼────────────────────────────────────────────────────┘
                 │
                 │  CORS: http://localhost:5173
                 │  credentials: true
                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     EXPRESS SERVER (localhost:3001)                  │
│                                                                      │
│   Middleware stack (applied in order)                                │
│   ├── cors()            – origin whitelist + credentials             │
│   ├── express.json()    – parse request bodies                       │
│   ├── cookieParser()    – parse cart cookie                          │
│   └── express.static()  – serve /uploads (avatar images)            │
│                                                                      │
│   Route modules                                                      │
│   ├── /api/auth         – register · login · /me                     │
│   ├── /api/profile      – get · update details · upload avatar       │
│   ├── /api/products     – list (filter/sort/search) · detail         │
│   ├── /api/cart         – get · add · update · clear  (cookie)       │
│   └── /api/orders       – place order · list orders                  │
│                                                                      │
│   Middleware                                                         │
│   ├── protect()         – JWT verification (Bearer token)            │
│   └── errorHandler()    – centralised error responses (AppError)     │
│                                                                      │
│                │ pg Pool                  │ multer (disk)            │
└───────────────┬┴──────────────────────────┴─────────────────────────┘
                │                                   │
                ▼                                   ▼
┌──────────────────────────┐       ┌──────────────────────────────┐
│   PostgreSQL :5432        │       │  backend/uploads/avatars/    │
│   Database: shopkart      │       │  (served as static files)    │
│                           │       └──────────────────────────────┘
│   Tables                  │
│   └── users               │
│       ├── id              │
│       ├── name            │
│       ├── email           │
│       ├── password (hash) │
│       ├── avatar          │
│       ├── address         │
│       └── created_at      │
└──────────────────────────┘

  ┌──────────────────────────────────────────────────┐
  │  In-memory (resets on server restart)            │
  │  ├── products[]   loaded from products.json      │
  │  └── orders[]     placed orders (not persisted)  │
  └──────────────────────────────────────────────────┘
```

---

## Folder Structure

```
shopkart/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js              PostgreSQL connection pool
│   │   │   └── migrate.sql        ALTER TABLE migration (avatar + address)
│   │   ├── data/
│   │   │   ├── inventory.js       Mutable in-memory product array
│   │   │   └── products.json      8 seed products (price in paise)
│   │   ├── middleware/
│   │   │   ├── auth.js            protect() — JWT verification
│   │   │   └── errorHandler.js    AppError class + global error handler
│   │   └── routes/
│   │       ├── auth.js            POST register/login, GET /me
│   │       ├── profile.js         GET/PUT profile, POST avatar upload
│   │       ├── products.js        GET list + categories + :id
│   │       ├── cart.js            GET/POST/PATCH/DELETE (cookie-based)
│   │       └── orders.js          POST place order, GET list
│   ├── uploads/
│   │   └── avatars/               Profile photo files (gitignored)
│   ├── .env                       Local secrets (gitignored)
│   ├── .env.example               Template for new developers
│   └── package.json
│
└── frontend/
    └── src/
        ├── components/
        │   ├── layout/
        │   │   ├── Navbar.jsx          Sticky nav — brand, auth, cart, profile
        │   │   ├── Navbar.module.css
        │   │   ├── Toast.jsx           Auto-dismissing notification (3s)
        │   │   └── Toast.module.css
        │   └── product/
        │       ├── ProductCard.jsx     Grid card — image, price, add-to-cart
        │       └── ProductCard.module.css
        ├── context/
        │   ├── AuthContext.jsx     user, loading, login/register/logout/updateUser
        │   └── CartContext.jsx     cartItems, cartTotal, cartCount + actions
        ├── hooks/
        │   ├── useAuth.js          Typed accessor for AuthContext
        │   ├── useCart.js          Typed accessor for CartContext
        │   └── useFetch.js         Generic GET hook with abort + refetch
        ├── pages/
        │   ├── HomePage.jsx            Product grid + filter/sort/search
        │   ├── ProductDetailPage.jsx
        │   ├── CartPage.jsx
        │   ├── CheckoutPage.jsx        Pre-filled from auth user profile
        │   ├── OrderSuccessPage.jsx
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   └── ProfilePage.jsx         Avatar upload, name, email, address
        ├── utils/
        │   └── formatPrice.js      Paise → ₹ (Intl.NumberFormat)
        ├── App.jsx                 Router, providers, ProtectedRoute
        ├── main.jsx
        └── index.css               CSS variables, global resets
```

---

## Data Flow Diagrams

### Authentication Flow

```
User fills Login form
        │
        ▼
LoginPage.handleSubmit()
        │
        ▼
AuthContext.login(email, password)
        │  POST /api/auth/login
        ▼
Backend validates credentials → bcrypt.compare()
        │
        ├─ FAIL → 401 "Invalid email or password"
        │          ▲ displayed in form error state
        │
        └─ OK  → JWT signed (7d expiry)
                  Response: { token, user: { id, name, email, avatar, address, created_at } }
                        │
                        ▼
              localStorage.setItem("token")
              setUser(user)
              axios.defaults.headers.Authorization = "Bearer <token>"
                        │
                        ▼
              navigate("/")  — Navbar shows avatar + name
```

### Cart Flow

```
User clicks "Add to cart"
        │
        ▼
ProductCard.handleAddToCart()
        │  POST /api/cart/add  { productId, quantity }
        │  withCredentials: true  ← sends/receives cookie
        ▼
Backend merges item into shopkart_cart cookie (JSON array)
        │
        ▼
CartContext.fetchCart()
        │  GET /api/cart
        ▼
Backend enriches cookie items with current product data + calculates total
Response: { items: [{ product, quantity }], total }
        │
        ▼
CartContext state updated → cartCount badge re-renders in Navbar
onAddToCart() called → useFetch refetches products (stock count updates)
```

### Checkout & Order Flow

```
CheckoutPage (protected — must be logged in)
Pre-filled: name + email from AuthContext, address from user.address
        │
User submits form
        │  POST /api/orders  { name, email, address }
        │  withCredentials: true
        ▼
Backend:
  1. Reads cart from cookie
  2. Validates all items are in stock
  3. Deducts quantities from in-memory products[]
  4. Creates order: { id: "ORD-<timestamp>", items, total, delivery }
  5. Clears cart cookie
        │
        ▼
Frontend: clearCart() → navigate("/order-success?orderId=ORD-xxx")
```

### Profile & Avatar Upload Flow

```
ProfilePage loads → form pre-filled from AuthContext user object
        │
User clicks "Change photo" → hidden <input type="file"> triggered
        │
Client-side validation:
  ├── file.type must start with "image/"
  └── file.size must be ≤ 3 MB  (3 × 1024 × 1024 bytes)
        │
        │  POST /api/profile/avatar  (multipart/form-data)
        │  Authorization: Bearer <token>
        ▼
Backend (Multer):
  ├── fileFilter: rejects non-image MIME types
  ├── limits.fileSize: 3 MB hard limit (returns 413 if exceeded)
  ├── Deletes old avatar file (best-effort)
  └── Saves new file → uploads/avatars/user-{id}-{timestamp}.ext
        │
        ▼
DB: UPDATE users SET avatar = '/uploads/avatars/...' WHERE id = $1
        │
        ▼
AuthContext.updateUser(data.user) — Navbar re-renders with new avatar instantly
```

---

## Database Schema

```sql
-- Run once to create the users table
CREATE TABLE users (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255)        NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  password    VARCHAR(255)        NOT NULL,   -- bcrypt hash (12 rounds)
  avatar      VARCHAR(255),                   -- path: /uploads/avatars/...
  address     TEXT,                           -- default delivery address
  created_at  TIMESTAMP DEFAULT NOW()
);

-- Migration for existing installs (backend/src/config/migrate.sql)
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS avatar  VARCHAR(255),
  ADD COLUMN IF NOT EXISTS address TEXT;
```

> **Note:** Products, cart items, and orders are **not** stored in PostgreSQL.
> Products live in `backend/src/data/products.json` (loaded into memory).
> Orders are stored in a server-side array and reset on restart.

---

## API Reference

All endpoints are prefixed with `http://localhost:3001`.

### Auth — `/api/auth`

| Method | Path | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/register` | — | `{ name, email, password }` | Create account. Password min 8 chars. |
| POST | `/login` | — | `{ email, password }` | Sign in. Returns JWT + full user object. |
| GET | `/me` | JWT | — | Returns current user from DB. |

### Profile — `/api/profile`

| Method | Path | Auth | Body / File | Description |
|---|---|---|---|---|
| GET | `/` | JWT | — | Get full profile (including avatar, address). |
| PUT | `/` | JWT | `{ name, address }` | Update name and delivery address. |
| POST | `/avatar` | JWT | `multipart/form-data` field `avatar` | Upload profile photo. Max 3 MB, images only. |

### Products — `/api/products`

| Method | Path | Auth | Query Params | Description |
|---|---|---|---|---|
| GET | `/` | — | `category`, `search`, `sort` | List products. Sort: `price_asc`, `price_desc`, `rating`. |
| GET | `/categories/list` | — | — | Returns array of unique category strings. |
| GET | `/:id` | — | — | Single product detail. |

### Cart — `/api/cart` *(cookie-based)*

| Method | Path | Auth | Body | Description |
|---|---|---|---|---|
| GET | `/` | — | — | Returns enriched cart items + total. |
| POST | `/add` | — | `{ productId, quantity }` | Add or increment item. |
| PATCH | `/update` | — | `{ productId, quantity }` | Set quantity. `0` removes the item. |
| DELETE | `/clear` | — | — | Empty the cart. |

### Orders — `/api/orders`

| Method | Path | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/` | — | `{ name, email, address }` | Place order. Validates stock, deducts, clears cart. |
| GET | `/` | — | — | List all orders (in-memory). |

### Error Response Shape

```json
{
  "success": false,
  "error": "Human-readable message",
  "stack": "..."
}
```

> `stack` is only included when `NODE_ENV=development`.

---

## Frontend Pages & Components

### Pages

| Route | Component | Protected | Description |
|---|---|---|---|
| `/` | `HomePage` | No | Product grid with category chips, sort dropdown, debounced search |
| `/products/:id` | `ProductDetailPage` | No | Full product info, quantity selector, add to cart |
| `/cart` | `CartPage` | No | Line items, quantity controls, order summary |
| `/checkout` | `CheckoutPage` | Yes | Delivery form (pre-filled from profile), order summary |
| `/order-success` | `OrderSuccessPage` | Yes | Confirmation with order ID |
| `/profile` | `ProfilePage` | Yes | Avatar upload, name/address edit, read-only email + join date |
| `/login` | `LoginPage` | No | Sign-in form |
| `/register` | `RegisterPage` | No | Account creation form |

### Shared Components

| Component | Purpose |
|---|---|
| `Navbar` | Sticky top bar. Shows avatar + first name when logged in, links to `/profile`. Cart badge with live count. |
| `Toast` | Bottom-right notification. Auto-dismisses after 3s. Success and error variants. |
| `ProductCard` | Reusable grid card. Calls `onAddToCart` callback after adding so stock count refreshes in the grid. |

---

## State Management

```
┌─────────────────────────────────────────────────────┐
│  AuthContext                                         │
│  ─────────────────────────────────────────────────  │
│  State:   user | loading                            │
│  Actions: login() register() logout() updateUser()  │
│                                                     │
│  On mount:  validates token in localStorage         │
│             via GET /api/auth/me                    │
│  On login:  stores JWT in localStorage              │
│             sets axios default Authorization header │
│  On logout: removes token + calls resetCart()       │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  CartContext                                         │
│  ─────────────────────────────────────────────────  │
│  State:   cartItems | cartTotal | cartCount         │
│           loading | notification                    │
│  Actions: addToCart() updateQuantity()              │
│           removeFromCart() clearCart() resetCart()  │
│           notify()                                  │
│                                                     │
│  On mount:  fetches cart via GET /api/cart          │
│  Mutations: re-fetch cart after every API call      │
│  Cookie:    managed entirely by the backend         │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  useFetch(url)                                       │
│  ─────────────────────────────────────────────────  │
│  Local state per component: data | loading | error  │
│  Aborts in-flight request on URL change or unmount  │
│  refetch() increments tick to re-run the effect     │
│  Clears data on URL change (no stale content flash) │
└─────────────────────────────────────────────────────┘
```

---

## Setup & Running Locally

### Prerequisites

- Node.js 18+
- Docker Desktop

### 1. Clone the repo

```bash
git clone <repo-url>
cd shopkart
```

### 2. Start PostgreSQL with Docker

```bash
docker run -d \
  --name shopkart-postgres \
  -e POSTGRES_DB=shopkart \
  -e POSTGRES_USER=shopkart_user \
  -e POSTGRES_PASSWORD=shopkart_pass \
  -p 5432:5432 \
  postgres:16
```

### 3. Create the database table

```bash
docker exec -it shopkart-postgres psql -U shopkart_user -d shopkart -c "
CREATE TABLE users (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  email      VARCHAR(255) UNIQUE NOT NULL,
  password   VARCHAR(255) NOT NULL,
  avatar     VARCHAR(255),
  address    TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);"
```

> **Existing install?** Run the migration instead:
> ```bash
> docker exec -i shopkart-postgres psql -U shopkart_user -d shopkart < backend/src/config/migrate.sql
> ```

### 4. Configure backend environment

```bash
cp backend/.env.example backend/.env
# Open backend/.env and set a strong JWT_SECRET
```

### 5. Install dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 6. Start both servers

```bash
# Terminal 1 — backend (port 3001)
cd backend && npm run dev

# Terminal 2 — frontend (port 5173)
cd frontend && npm run dev
```

Open **http://localhost:5173**

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Required | Description |
|---|---|---|---|
| `PORT` | `3001` | No | Express server port |
| `NODE_ENV` | `development` | No | Enables stack traces in error responses |
| `FRONTEND_URL` | `http://localhost:5173` | No | CORS allowed origin |
| `DB_HOST` | `localhost` | Yes | PostgreSQL host |
| `DB_PORT` | `5432` | Yes | PostgreSQL port |
| `DB_NAME` | `shopkart` | Yes | Database name |
| `DB_USER` | `shopkart_user` | Yes | Database user |
| `DB_PASSWORD` | — | Yes | Database password |
| `JWT_SECRET` | — | **Yes** | Secret key for signing tokens — use a long random string |
| `JWT_EXPIRES_IN` | `7d` | No | Token lifetime |

### Frontend (`frontend/.env` — optional)

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3001` | Backend base URL |

---

## Key Design Decisions

**Prices stored in paise**
All prices are integers in paise (1/100th of a rupee) to avoid floating-point arithmetic errors. `formatPrice()` converts to ₹ display using `Intl.NumberFormat`.

**Cart in HTTP-only cookies**
The cart is stored as a JSON cookie managed entirely by the backend. HTTP-only prevents XSS access. No login is required to have a cart. The backend enriches cart items with live product data on every `GET /api/cart` to always reflect current prices and stock.

**JWT in localStorage**
The JWT is stored in localStorage (not a cookie) to avoid CSRF concerns and to keep auth separate from the cart cookie. The token is attached to all axios requests via `axios.defaults.headers.Authorization`, set reactively in a `useEffect` that watches the `user` state.

**Protected routes use a `loading` guard**
`ProtectedRoute` returns `null` while `AuthContext.loading` is true (i.e., while the stored token is being validated against the backend on first load). This prevents a flash-redirect to `/login` for legitimate returning users.

**Avatar stored on disk, path in DB**
Uploaded avatars are written to `backend/uploads/avatars/` and served as static files via `express.static`. The DB stores only the relative path (e.g. `/uploads/avatars/user-1-1234567890.jpg`). Old files are deleted on re-upload to avoid accumulation.

**Full user returned on login**
The login and register API responses return the complete user object (`avatar`, `address`, `created_at` included). This ensures the profile page is fully populated immediately after login without requiring a second round-trip to `/api/auth/me`.

---

## Known Limitations

| Area | Limitation |
|---|---|
| Orders | Stored in-memory — lost on server restart. Needs a `orders` DB table. |
| Stock | Decremented in-memory — resets on restart. Needs DB persistence. |
| Cart | Not associated with a user account — shared by anyone on the same browser. |
| Search | Filtered in-memory on the backend — will not scale to large catalogues. |
| Product images | Unsplash URLs — require internet access to display. |
| Auth | No password reset or email verification flow. |
| Payments | No payment gateway — orders are placed directly without charging. |
| File storage | Avatars stored on local disk — not suitable for multi-instance deployments. Use S3 or similar for production. |
