# Shopkart

A full-stack e-commerce application built with React (Vite) on the frontend and Node.js/Express on the backend, backed by PostgreSQL and integrated with Razorpay for payments.

---

## Table of Contents

- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Step-by-Step Setup](#step-by-step-setup)
  - [Step 1 — Clone the Repository](#step-1--clone-the-repository)
  - [Step 2 — Set Up PostgreSQL](#step-2--set-up-postgresql)
  - [Step 3 — Configure Environment Variables](#step-3--configure-environment-variables)
  - [Step 4 — Install Dependencies](#step-4--install-dependencies)
  - [Step 5 — Seed the Database](#step-5--seed-the-database)
  - [Step 6 — Start the Application](#step-6--start-the-application)
- [Verifying the Setup](#verifying-the-setup)
- [Available Scripts](#available-scripts)
- [API Endpoints](#api-endpoints)
- [Common Issues](#common-issues)
- [Environment Variables Reference](#environment-variables-reference)

---

## Screenshots

### Home
| Light | Dark |
|-------|------|
| ![Home Light](docs/screenshots/01_home_light.png) | ![Home Dark](docs/screenshots/02_home_dark.png) |

### Register
![Register](docs/screenshots/03_register_light.png)

### Sign In
![Sign In](docs/screenshots/04_login_light.png)

### Cart
| Light | Dark |
|-------|------|
| ![Cart Light](docs/screenshots/07_cart_light.png) | ![Cart Dark](docs/screenshots/07_cart_dark.png) |

### Checkout
| Light | Dark |
|-------|------|
| ![Checkout Light](docs/screenshots/08_checkout_light.png) | ![Checkout Dark](docs/screenshots/08_checkout_dark.png) |

### Razorpay Payment
| Light | Dark |
|-------|------|
| ![Razorpay Light](docs/screenshots/11_razorpay_light.png) | ![Razorpay Dark](docs/screenshots/11_razorpay_dark.png) |

### My Orders
![Orders](docs/screenshots/09_orders_light.png)

### Profile
| Light | Dark |
|-------|------|
| ![Profile Light](docs/screenshots/10_profile_light.png) | ![Profile Dark](docs/screenshots/10_profile_dark.png) |

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 19, Vite, React Router, Axios |
| Backend   | Node.js, Express 5, ES Modules      |
| Database  | PostgreSQL                          |
| Payments  | Razorpay                            |
| Auth      | JWT (HTTP-only cookies)             |

---

## Prerequisites

Make sure the following are installed on your machine before you start:

- [Node.js](https://nodejs.org/) v18 or higher
- [npm](https://www.npmjs.com/) v9 or higher
- [PostgreSQL](https://www.postgresql.org/download/) v14 or higher

Verify your versions:

```bash
node -v
npm -v
psql --version
```

---

## Project Structure

```
shopkart/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js            # PostgreSQL pool
│   │   │   ├── migrate_v2.sql   # Schema (run once)
│   │   │   ├── migrate.sql      # Profile columns migration (run once)
│   │   │   └── seed.js          # Seeds products from DummyJSON API
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── server.js
│   ├── uploads/                 # Auto-created by server (user avatars)
│   ├── .env                     # Backend env vars (you create this)
│   └── package.json
├── frontend/
│   ├── src/
│   ├── .env                     # Frontend env vars (you create this)
│   └── package.json
└── README.md
```

---

## Step-by-Step Setup

### Step 1 — Clone the Repository

```bash
git clone https://github.com/<your-username>/shopkart.git
cd shopkart
```

---

### Step 2 — Set Up PostgreSQL

#### 2a. Start PostgreSQL

Make sure your PostgreSQL service is running:

```bash
# macOS (Homebrew)
brew services start postgresql

# Ubuntu / Debian
sudo systemctl start postgresql

# Windows
# Start via Services panel or pgAdmin
```

#### 2b. Create the database and user

Connect to PostgreSQL as the superuser:

```bash
psql -U postgres
```

Run the following SQL commands:

```sql
CREATE USER shopkart_user WITH PASSWORD 'shopkart_pass';
CREATE DATABASE shopkart OWNER shopkart_user;
GRANT ALL PRIVILEGES ON DATABASE shopkart TO shopkart_user;
\q
```

#### 2c. Run the schema migration

This creates all the required tables (`users`, `products`, `orders`, `order_items`, `payments`):

```bash
psql -U shopkart_user -d shopkart -f backend/src/config/migrate_v2.sql
```

Then run the profile columns migration to add `avatar` and `address` to the users table:

```bash
psql -U shopkart_user -d shopkart -f backend/src/config/migrate.sql
```

You will be prompted for the password (`shopkart_pass`) for each command.

---

### Step 3 — Configure Environment Variables

#### Backend — `backend/.env`

Create the file `backend/.env` with the following content:

```env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=5432
DB_NAME=shopkart
DB_USER=shopkart_user
DB_PASSWORD=shopkart_pass

JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

> **JWT_SECRET**: Generate a strong secret by running:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```
>
> **Razorpay keys**: Sign up at [razorpay.com](https://razorpay.com), go to **Settings > API Keys**, and generate a test key pair. Use test keys (`rzp_test_...`) for local development.

#### Frontend — `frontend/.env`

Create the file `frontend/.env` with the following content:

```env
VITE_API_URL=http://localhost:3001
```

---

### Step 4 — Install Dependencies

Run `npm install` in both `backend/` and `frontend/`. You can open two terminals and run them simultaneously:

```bash
# Terminal 1 — Backend
cd backend
npm install

# Terminal 2 — Frontend
cd frontend
npm install
```

---

### Step 5 — Seed the Database

The product catalog is fetched from the [DummyJSON API](https://dummyjson.com) and inserted into your local database. Run this once from the `backend/` directory:

```bash
cd backend
npm run seed
```

Expected output:

```
Fetching products from DummyJSON…
Fetched 194 products.
Seeded 194 products successfully.
```

> Re-running the seed command will truncate and re-insert all products.

---

### Step 6 — Start the Application

You need two terminals running simultaneously.

#### Terminal 1 — Backend

```bash
cd backend
npm run dev
```

Expected output:

```
Server running on http://localhost:3001
Connected to PostgreSQL
```

#### Terminal 2 — Frontend

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser. You should see the Shopkart homepage with products loaded.

---

## Verifying the Setup

Confirm the backend is healthy:

```bash
curl http://localhost:3001/health
# Expected: {"status":"ok","timestamp":"..."}
```

---

## Available Scripts

### Backend (`backend/`)

| Command         | Description                                   |
|-----------------|-----------------------------------------------|
| `npm run dev`   | Start server with hot-reload (nodemon)         |
| `npm start`     | Start server without hot-reload               |
| `npm run seed`  | Seed products from DummyJSON into PostgreSQL   |

### Frontend (`frontend/`)

| Command           | Description                          |
|-------------------|--------------------------------------|
| `npm run dev`     | Start Vite dev server                |
| `npm run build`   | Build for production (outputs `dist/`)|
| `npm run preview` | Preview the production build         |
| `npm run lint`    | Run ESLint                           |

---

## API Endpoints

| Method | Path                          | Description                   | Auth Required |
|--------|-------------------------------|-------------------------------|---------------|
| GET    | `/health`                     | Health check                  | No            |
| POST   | `/api/auth/register`          | Register a new user           | No            |
| POST   | `/api/auth/login`             | Login and receive JWT cookie  | No            |
| POST   | `/api/auth/logout`            | Clear JWT cookie              | Yes           |
| GET    | `/api/auth/me`                | Get current user              | Yes           |
| GET    | `/api/products`               | List all products             | No            |
| GET    | `/api/products/:id`           | Get a single product          | No            |
| GET    | `/api/cart`                   | Get user's cart               | Yes           |
| POST   | `/api/cart`                   | Add item to cart              | Yes           |
| DELETE | `/api/cart/:id`               | Remove item from cart         | Yes           |
| GET    | `/api/orders`                 | Get user's orders             | Yes           |
| POST   | `/api/orders`                 | Place an order                | Yes           |
| GET    | `/api/profile`                | Get user profile              | Yes           |
| PUT    | `/api/profile`                | Update profile / upload avatar| Yes           |
| POST   | `/api/razorpay/create-order`  | Create Razorpay order         | Yes           |
| POST   | `/api/razorpay/verify`        | Verify Razorpay payment       | Yes           |

---

## Common Issues

**`ECONNREFUSED` on backend startup**
PostgreSQL is not running. Start it:
```bash
# macOS
brew services start postgresql
# Linux
sudo systemctl start postgresql
```

**`relation "products" does not exist`**
The migration hasn't been run. Follow Step 2c.

**Products page is empty**
The seed hasn't been run. Follow Step 5.

**Razorpay checkout not opening**
Ensure `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are correctly set in `backend/.env` and that you are using test keys (`rzp_test_...`) for local development.

**CORS errors in the browser**
Ensure `FRONTEND_URL` in `backend/.env` exactly matches the URL your frontend is on (including port), e.g. `http://localhost:5173`.

**`password authentication failed for user "shopkart_user"`**
The `DB_PASSWORD` in `backend/.env` does not match the password set in Step 2b.

---

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable              | Required | Default                 | Description                        |
|-----------------------|----------|-------------------------|------------------------------------|
| `PORT`                | No       | `3001`                  | Port the Express server listens on |
| `NODE_ENV`            | No       | `development`           | `development` or `production`      |
| `FRONTEND_URL`        | No       | `http://localhost:5173` | Allowed CORS origin                |
| `DB_HOST`             | No       | `localhost`             | PostgreSQL host                    |
| `DB_PORT`             | No       | `5432`                  | PostgreSQL port                    |
| `DB_NAME`             | Yes      | —                       | PostgreSQL database name           |
| `DB_USER`             | Yes      | —                       | PostgreSQL user                    |
| `DB_PASSWORD`         | Yes      | —                       | PostgreSQL password                |
| `JWT_SECRET`          | Yes      | —                       | Secret for signing JWT tokens      |
| `JWT_EXPIRES_IN`      | No       | `7d`                    | JWT expiry duration                |
| `RAZORPAY_KEY_ID`     | Yes      | —                       | Razorpay API key ID                |
| `RAZORPAY_KEY_SECRET` | Yes      | —                       | Razorpay API key secret            |

### Frontend (`frontend/.env`)

| Variable       | Required | Default                 | Description             |
|----------------|----------|-------------------------|-------------------------|
| `VITE_API_URL` | Yes      | `http://localhost:3001` | Backend API base URL    |
