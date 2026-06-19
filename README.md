# 📦 Product Inventory System

A full-stack MERN application for managing product inventory with full CRUD operations, category filtering, pagination, and a modern UI.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Vanilla CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose ODM) |
| Notifications | react-hot-toast |

---

## 📁 Project Structure

```
Inventory_managment/
├── client/               # React frontend (Vite)
│   └── src/
│       ├── components/   # ProductForm, ProductTable, Filters, Pagination, Spinner
│       ├── App.jsx        # Root component
│       ├── api.js         # API helper functions
│       └── index.css      # Global styles
│
└── server/               # Express backend
    ├── controllers/       # Route controllers
    ├── models/            # Mongoose models (Product, Category)
    ├── routes/            # API routes
    ├── middleware/        # Error handler
    ├── scripts/           # Database seeder
    └── server.js          # Entry point
```

---

## ⚙️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account and cluster

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd Inventory_managment
```

### 2. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server/` directory:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority
PORT=5000
```

> ⚠️ **Important:** If your password contains special characters (e.g., `@`, `#`, `!`), percent-encode them. For example, `p@ss` becomes `p%40ss`.

Start the backend server:

```bash
npm run dev
```

The API will run at `http://localhost:5000`.

### 3. Set Up the Frontend

```bash
cd ../client
npm install
npm run dev
```

The frontend will run at `http://localhost:5173`.

---

## 🌱 Database Seeding

The server automatically seeds the default product categories on startup if none exist. You can also run the seeder manually:

```bash
cd server
npm run seed
```

Default categories seeded: **Electronics, Clothing, Food & Beverages, Books, Home & Kitchen, Sports, Toys, Beauty & Health**.

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | Get all products (with pagination & filters) |
| `POST` | `/api/products` | Create a new product |
| `PUT` | `/api/products/:id` | Update a product |
| `DELETE` | `/api/products/:id` | Delete a product |
| `GET` | `/api/categories` | Get all categories |

### Query Parameters for `GET /api/products`

| Param | Type | Description |
|---|---|---|
| `page` | number | Page number (default: `1`) |
| `limit` | number | Items per page (default: `5`) |
| `search` | string | Search by product name |
| `categories` | string | Comma-separated category IDs to filter by |

---

## ✨ Features

- ✅ **Full CRUD** — Create, Read, Update, and Delete products
- ✅ **Search & Filter** — Real-time name search and multi-category filter
- ✅ **Pagination** — Server-side paginated product list
- ✅ **Edit Mode** — Pre-fill form for seamless updates
- ✅ **Toast Notifications** — Instant feedback for all operations
- ✅ **Loading States** — Spinner on every async action
- ✅ **Form Validation** — Client-side and server-side validation
- ✅ **Icon Buttons** — Tabler SVG icons for Edit and Delete actions

---

## 🔒 Production Notes

- Restrict your MongoDB Atlas IP whitelist to specific IPs before deploying.
- Store all secrets in environment variables — never commit `.env` to version control.
- Build the frontend for production with `npm run build` inside the `client/` directory.
