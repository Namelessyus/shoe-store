# ShoeStore — Full Codex Prompt

> Copy and paste everything below this line into Codex.

---

## Project Overview

Build a full-stack e-commerce web application called **ShoeStore** — a platform where customers can browse, review, and purchase footwear, and administrators can manage products, inventory, and orders. This is an academic project for a small-scale online shoe business.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), Shadcn/ui, Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MySQL |
| Auth | JWT stored in httpOnly cookies |
| Images | Cloudinary (free tier) |
| Structure | Monorepo (`/client` + `/server` in one repo) |
| Payment | Mock/simulated (no real gateway) |

---

## Project Structure

```
shoestore/
├── client/                      # React + Vite frontend
│   ├── src/
│   │   ├── api/                 # Axios instance + API call functions
│   │   ├── components/          # Shared UI components
│   │   │   └── ui/              # Shadcn components
│   │   ├── pages/               # Route-level page components
│   │   │   ├── auth/            # Login, Register
│   │   │   ├── customer/        # Home, ProductList, ProductDetail, Cart, Checkout, Orders, Profile
│   │   │   └── admin/           # Dashboard, Products, Orders, Inventory, Customers
│   │   ├── context/             # AuthContext, CartContext
│   │   ├── hooks/               # useAuth, useCart, usePagination
│   │   ├── layouts/             # CustomerLayout, AdminLayout
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js            # MySQL connection pool (mysql2/promise)
│   │   ├── controllers/         # auth, products, orders, users, reviews, payments, inventory
│   │   ├── middleware/
│   │   │   ├── auth.js          # verifyToken, requireAdmin
│   │   │   └── upload.js        # Multer + Cloudinary storage
│   │   ├── routes/              # One file per resource
│   │   └── app.js               # Express app entry
│   ├── seeds/
│   │   ├── schema.sql           # Full DB schema (DROP IF EXISTS + CREATE)
│   │   └── seed.js              # Node.js seed script — run with: npm run seed
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

---

## Database Schema

Create the following MySQL tables in `server/seeds/schema.sql`. Use `IF NOT EXISTS`. Use `utf8mb4` charset.

```sql
-- Users
CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,       -- bcrypt hashed
  role ENUM('customer', 'admin') DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories
CREATE TABLE categories (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL,
  description TEXT
);

-- Products
CREATE TABLE products (
  product_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock INT DEFAULT 0,
  category_id INT,
  image_url VARCHAR(500),
  cloudinary_public_id VARCHAR(300),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

-- Orders
CREATE TABLE orders (
  order_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('Pending','Processed','Shipped','Delivered','Cancelled') DEFAULT 'Pending',
  shipping_address TEXT,
  order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Order Items
CREATE TABLE order_items (
  order_item_id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,         -- price at time of purchase
  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
);

-- Payments
CREATE TABLE payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL UNIQUE,
  amount DECIMAL(10,2) NOT NULL,
  payment_status ENUM('Pending','Completed','Failed') DEFAULT 'Pending',
  payment_method VARCHAR(50) DEFAULT 'Mock Payment',
  paid_at TIMESTAMP NULL,
  FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

-- Reviews
CREATE TABLE reviews (
  review_id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  user_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_review (product_id, user_id),  -- one review per user per product
  FOREIGN KEY (product_id) REFERENCES products(product_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id)
);
```

---

## Seed Data

In `server/seeds/seed.js`, write a Node.js script that:

1. Reads `schema.sql` and runs it via `mysql2/promise`
2. Inserts the following data programmatically

### Categories (insert 3)
- Sports
- Casual
- Formal

### Products (insert at least 30 products total — 10 per category)

Use **real shoe brand/model names** with **generated prices and descriptions**. Examples below — expand to 30 total:

**Sports (10 products)**
- Nike Air Max 270 — Rs 8,500 — Lightweight daily trainer with large Air unit for all-day comfort.
- Adidas Ultraboost 22 — Rs 12,000 — High-performance running shoe with responsive Boost midsole.
- Puma Velocity Nitro 2 — Rs 7,200 — Speed-focused running shoe with Nitro foam for explosive energy return.
- New Balance Fresh Foam 1080v12 — Rs 11,500 — Premium cushioned trainer for long-distance runs.
- Brooks Ghost 14 — Rs 9,800 — Balanced everyday trainer with DNA LOFT cushioning.
- Asics Gel-Nimbus 24 — Rs 10,500 — Maximum cushion shoe for high-mileage runners.
- Saucony Ride 15 — Rs 8,900 — Versatile daily trainer with PWRRUN cushioning.
- Reebok Floatride Energy 4 — Rs 6,500 — Lightweight and responsive for fast training days.
- Under Armour HOVR Phantom 3 — Rs 9,200 — Connected running shoe with energy return foam.
- Hoka Clifton 9 — Rs 11,000 — Ultra-cushioned road runner perfect for recovery days.

**Casual (10 products)**
- Nike Air Force 1 '07 — Rs 7,500 — Iconic low-top sneaker with classic clean leather upper.
- Adidas Stan Smith — Rs 6,800 — Timeless tennis-inspired sneaker in premium leather.
- Vans Old Skool — Rs 5,500 — Skate-inspired low-top with signature side stripe.
- Converse Chuck Taylor All Star — Rs 4,800 — The original high-top canvas sneaker.
- Puma Suede Classic XXI — Rs 5,200 — Vintage-inspired suede sneaker with clean profile.
- New Balance 574 — Rs 6,200 — Retro lifestyle sneaker with ENCAP midsole technology.
- Reebok Classic Leather — Rs 5,800 — Heritage leather sneaker with soft garment leather upper.
- Skechers D'Lites — Rs 4,500 — Chunky retro sneaker with Memory Foam insole comfort.
- DC Shoes Court Graffik — Rs 5,000 — Skate-inspired court shoe with durable suede and canvas.
- Etnies Marana — Rs 5,600 — Vulcanized skate shoe with STI Level 3 foam insole.

**Formal (10 products)**
- Clarks Desert Boot — Rs 9,500 — Iconic suede chukka boot with crepe sole, a wardrobe essential.
- Bata Senator Oxford — Rs 4,200 — Classic full-grain leather Oxford for professional settings.
- Lee Cooper Brogue — Rs 3,800 — Detailed brogue wingtip in synthetic leather, smart and affordable.
- Red Tape Derby — Rs 3,500 — Lace-up derby shoe with cushioned insole for all-day wear.
- Hush Puppies Cyrus — Rs 5,500 — Softly padded slip-on with Bounce+ comfort technology.
- Woodland Oxford — Rs 6,000 — Durable leather Oxford with rubber sole, great for office wear.
- Florsheim Castellan — Rs 8,200 — Premium cap-toe Oxford in full-grain calfskin leather.
- Ecco Helsinki 2 — Rs 11,000 — Lightweight premium leather Oxford with direct-injected sole.
- Johnston & Murphy Melton — Rs 9,800 — Penny loafer in hand-stained leather with lug sole.
- Rockport City Smart — Rs 7,500 — Versatile dress shoe with truTECH comfort technology.

Use a placeholder Cloudinary URL for all products:
`https://res.cloudinary.com/demo/image/upload/shoes/placeholder.jpg`
Set `cloudinary_public_id` to `'shoes/placeholder'` for all seeded products.

### Users (insert 3)
- **Admin**: name=`Admin User`, email=`admin@shoestore.com`, password=`admin123` (bcrypt hashed), role=`admin`
- **Customer 1**: name=`Priya Thapa`, email=`priya@example.com`, password=`customer123` (bcrypt hashed), role=`customer`
- **Customer 2**: name=`Rahul Karki`, email=`rahul@example.com`, password=`customer123` (bcrypt hashed), role=`customer`

### Sample Orders (insert 5)
- Create 5 sample orders for the two customer users with a mix of statuses (Pending, Processed, Shipped, Delivered).
- Each order should have 1–3 order items referencing seeded products.
- Create corresponding payment records (Completed for Delivered/Shipped, Pending for Pending).

### Sample Reviews (insert 10)
- Add 10 reviews across various products from the two customer users.
- Mix of ratings (3–5 stars) with short realistic comments.

### Seed Script Execution
- The script must: drop and recreate all tables via `schema.sql`, then insert all data.
- Add to `server/package.json`:
  ```json
  "scripts": {
    "seed": "node seeds/seed.js",
    "dev": "nodemon src/app.js"
  }
  ```
- Running `npm run seed` from `/server` should complete the full setup with a success log.

---

## Backend API — Express Routes

All routes prefixed with `/api`. Use `express.Router()`. JWT middleware: `verifyToken` checks httpOnly cookie `token`. `requireAdmin` additionally checks `role === 'admin'`.

### Auth — `/api/auth`
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Register new customer. Hash password with bcrypt (salt=10). Return JWT in httpOnly cookie. |
| POST | `/login` | Public | Validate credentials, return JWT in httpOnly cookie + user info (no password). |
| POST | `/logout` | Public | Clear the httpOnly cookie. |
| GET | `/me` | verifyToken | Return current user info from JWT. |

### Products — `/api/products`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/` | Public | List products. Support query params: `?category=`, `?search=`, `?page=`, `?limit=`, `?sort=price_asc\|price_desc\|newest`. Return total count for pagination. |
| GET | `/:id` | Public | Single product with its category, average rating, and reviews (with reviewer name). |
| POST | `/` | requireAdmin | Create product. Accept multipart/form-data. Upload image to Cloudinary. |
| PUT | `/:id` | requireAdmin | Update product fields. If new image uploaded, delete old from Cloudinary, upload new. |
| DELETE | `/:id` | requireAdmin | Soft delete (set `is_active = false`). |

### Categories — `/api/categories`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/` | Public | List all categories. |
| POST | `/` | requireAdmin | Create category. |
| PUT | `/:id` | requireAdmin | Update category. |
| DELETE | `/:id` | requireAdmin | Delete category. |

### Orders — `/api/orders`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/` | requireAdmin | List all orders with user info. Support `?status=` filter and pagination. |
| GET | `/my` | verifyToken | Current user's orders with items and product names. |
| GET | `/:id` | verifyToken | Single order detail. Customers can only view their own. |
| POST | `/` | verifyToken | Place order. Body: `{ items: [{product_id, quantity}], shipping_address }`. Validate stock. Deduct stock. Create order + order_items + payment (status=Pending). Return order. |
| PATCH | `/:id/status` | requireAdmin | Update order status. When set to Delivered, also set payment status to Completed. |
| DELETE | `/:id` | verifyToken | Cancel order (set status=Cancelled). Only if status is Pending. Restore stock. |

### Payments — `/api/payments`
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/mock/:orderId` | verifyToken | Simulate payment. Set payment_status=Completed, paid_at=NOW(), update order status to Processed. Return success message. |
| GET | `/:orderId` | verifyToken | Get payment details for an order. |

### Reviews — `/api/reviews`
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/` | verifyToken | Submit review. Body: `{ product_id, rating, comment }`. Enforce one review per user per product (return 409 if duplicate). Only allow if user has a Delivered order containing that product. |
| PUT | `/:id` | verifyToken | Edit own review. |
| DELETE | `/:id` | verifyToken | Delete own review. Admins can delete any. |

### Users — `/api/users`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/` | requireAdmin | List all customers (role=customer) with order count. |
| GET | `/:id` | requireAdmin | Single user profile + order history. |
| PUT | `/profile` | verifyToken | Update own name, email. |
| PUT | `/password` | verifyToken | Change own password (verify old password first). |

### Inventory — `/api/inventory`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/` | requireAdmin | List all products with stock levels. Flag low stock (stock < 10). |
| PATCH | `/:productId` | requireAdmin | Manually update stock level. |

### Dashboard — `/api/dashboard`
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/stats` | requireAdmin | Return: total revenue, total orders, total customers, low stock count, orders by status (counts), revenue by month (last 6 months), top 5 products by revenue. |

---

## Frontend Pages & Components

### Shared / Layout
- **`CustomerLayout`**: Navbar (logo, search bar, category links, cart icon with item count badge, user menu), Footer.
- **`AdminLayout`**: Sidebar (Dashboard, Products, Orders, Inventory, Customers), top bar with admin name.
- **`ProtectedRoute`**: Redirects to login if not authenticated. `AdminRoute` also checks role.

### Auth Pages
- **`/login`**: Email + password form. Show error on invalid credentials. On success, redirect based on role (admin → `/admin/dashboard`, customer → `/`).
- **`/register`**: Name, email, password, confirm password. Client-side validation. On success, redirect to home.

### Customer Pages
- **`/` (Home)**: Hero banner. Featured products grid (newest 8). Category quick-links (Sports, Casual, Formal cards). "Why Shop With Us" section.
- **`/products`**: Product listing with:
  - Left sidebar: category filter (checkboxes), price range slider, rating filter
  - Top: search bar, sort dropdown (Newest, Price Low→High, Price High→Low)
  - Product cards with image, name, price, star rating, "Add to Cart" button
  - Pagination (10 per page)
- **`/products/:id`** (Product Detail):
  - Large image, name, category badge, price, stock status
  - Quantity selector, "Add to Cart" button
  - Description section
  - Reviews section: average stars, review count, list of reviews with stars + comment + reviewer name + date
  - Review form (if logged in + has purchased + not yet reviewed): star picker + comment textarea
- **`/cart`**: List of cart items (image, name, price, quantity stepper, remove button). Order summary sidebar with subtotal, mock shipping (flat Rs 150), total. "Proceed to Checkout" button. Cart state managed in `CartContext` (localStorage persisted).
- **`/checkout`**: Shipping address form (full name, phone, address, city). Order summary. "Place Order" button → calls POST /api/orders → on success, shows mock payment page.
- **`/payment/:orderId`** (Mock Payment): Display order total. Show a card-like UI with dummy card number `4242 4242 4242 4242`, expiry `12/26`, CVV `123` (pre-filled, non-editable, for demo). "Pay Now" button → calls POST /api/payments/mock/:orderId → shows success screen with order ID and "View My Orders" link.
- **`/orders`**: List of customer's orders. Each row: order ID, date, total, status badge (color-coded), "View Details" link.
- **`/orders/:id`**: Order detail: items table, shipping address, payment status, order status timeline.
- **`/profile`**: Update name/email form. Change password form (old password + new password).

### Admin Pages
- **`/admin/dashboard`**: Stats cards (Revenue, Orders, Customers, Low Stock). Bar chart of revenue by month (use Recharts). Pie/donut chart of orders by status. Recent orders table (last 10).
- **`/admin/products`**: Searchable, sortable products table. Columns: image thumbnail, name, category, price, stock, status. "Add Product" button → opens modal/drawer. Edit and delete buttons per row.
- **`/admin/products/new`** + **`/admin/products/:id/edit`**: Form with: name, description, price, stock, category (dropdown), image upload (preview before save, upload to Cloudinary via backend).
- **`/admin/orders`**: All orders table. Filter by status. Click row to view detail. Status update dropdown per order.
- **`/admin/inventory`**: Products table with stock column. Inline stock edit. Low-stock items highlighted in red/orange. Filter: "Show low stock only".
- **`/admin/customers`**: Customer list with name, email, order count, join date. Click to view customer detail with their order history.

---

## Key Implementation Details

### JWT Auth
- On login/register, sign JWT with `{ user_id, email, role }`, expiry `7d`.
- Store in httpOnly, secure (in production), sameSite=`lax` cookie.
- Frontend `AuthContext` calls `GET /api/auth/me` on mount to rehydrate user state.
- Axios instance in `/client/src/api/axios.js` must use `withCredentials: true`.

### Cart
- `CartContext` stores cart items in `localStorage`.
- Cart item: `{ product_id, name, price, image_url, quantity }`.
- Provide `addToCart`, `removeFromCart`, `updateQty`, `clearCart`, `cartTotal`, `cartCount`.

### Image Upload
- Backend uses `multer` + `multer-storage-cloudinary` (or `cloudinary.uploader.upload_stream`).
- On product update, if a new image is provided, delete old image from Cloudinary using `cloudinary_public_id` before uploading new.
- Frontend uses a controlled `<input type="file">` that shows a preview using `URL.createObjectURL`.

### Mock Payment Flow
1. Customer clicks "Place Order" → POST `/api/orders` → order created with status `Pending`, payment status `Pending`.
2. Redirected to `/payment/:orderId`.
3. Customer clicks "Pay Now" → POST `/api/payments/mock/:orderId` → payment status set to `Completed`, order status set to `Processed`.
4. Success screen shown.

### Reviews
- A customer can only leave a review if they have at least one order with status `Delivered` that contains the product.
- One review per user per product (enforced in DB with UNIQUE constraint and in backend with 409 response).
- Product detail page shows average rating (1 decimal) and total review count.

### Error Handling
- All Express controllers wrapped in try/catch.
- A global error handler middleware in `app.js`: `app.use((err, req, res, next) => res.status(err.status || 500).json({ message: err.message }))`.
- Frontend Axios instance: add response interceptor to handle 401 (clear auth state, redirect to login).

### Security
- All SQL queries use parameterized queries via `mysql2` (no raw string interpolation).
- Passwords hashed with bcrypt salt rounds = 10.
- JWT secret from `process.env.JWT_SECRET`.
- CORS configured to allow only `http://localhost:5173` (Vite dev) in development.

---

## Environment Variables

### `server/.env` (modelled from `.env.example`)
```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=shoestore
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5173
```

### `client/.env`
```
VITE_API_BASE_URL=http://localhost:5000
```

---

## `.env.example`

Create a root `.env.example` and also `server/.env.example` with all keys listed but values blank or with placeholder comments. Do NOT commit real values.

---

## `.gitignore`

```
node_modules/
.env
dist/
build/
*.local
.DS_Store
```

---

## README.md

Include:
1. **Project Overview** (1 paragraph)
2. **Prerequisites**: Node.js >= 18, MySQL 8.x, Cloudinary account (free), Git
3. **Setup (step by step)**:
   - Clone repo
   - Create MySQL database: `CREATE DATABASE shoestore;`
   - `cd server && npm install && cp .env.example .env` → fill in `.env`
   - `npm run seed` → seeds DB with schema + data
   - `cd ../client && npm install && cp .env.example .env`
   - `cd ../server && npm run dev` (starts backend on port 5000)
   - Open new terminal: `cd client && npm run dev` (starts frontend on port 5173)
4. **Default Credentials** table (admin + customer logins)
5. **API Overview** (list of route groups)
6. **Folder Structure** diagram
7. **Notes**: Cloudinary images are placeholders in seed data — upload real images via admin panel.

---

## Package Dependencies

### `server/package.json` — key dependencies:
```
express, mysql2, bcryptjs, jsonwebtoken, cookie-parser, cors, dotenv,
multer, cloudinary, multer-storage-cloudinary, nodemon (dev)
```

### `client/package.json` — key dependencies:
```
react, react-dom, react-router-dom, axios, tailwindcss, @shadcn/ui components,
recharts, lucide-react, react-hook-form, zod, @hookform/resolvers, clsx
```

Initialize Shadcn with: `npx shadcn-ui@latest init` using the **Default** style, **Neutral** base color, CSS variables enabled.

Shadcn components to install: `button`, `card`, `input`, `label`, `badge`, `select`, `dialog`, `dropdown-menu`, `table`, `toast`, `avatar`, `separator`, `sheet`, `skeleton`, `alert`, `tabs`, `form`, `slider`

---

## Cross-OS Compatibility Notes

- Use `path.join(__dirname, ...)` for all file paths in Node.js (never hardcode `/` or `\`).
- Use `cross-env` package in package.json scripts if setting `NODE_ENV`.
- MySQL connection via host/port (not socket), so it works on Windows too.
- All npm scripts should work on macOS (M1/M2), Linux, and Windows.
- In `vite.config.js`, set `server.proxy` to forward `/api` to `http://localhost:5000` during development (so no CORS issues in dev).

```js
// vite.config.js
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:5000'
    }
  }
})
```

When proxy is used, `VITE_API_BASE_URL` can be empty string in dev — Axios base URL should be `''` in dev or the env var.

---

## Final Checklist for Codex

Make sure the generated project:
- [ ] Has a working `npm run seed` that sets up the DB from scratch
- [ ] Has JWT auth with httpOnly cookies working end-to-end
- [ ] Admin and customer roles are enforced on both frontend routes and backend routes
- [ ] Cart persists in localStorage
- [ ] Mock payment flow completes fully (order → payment → success screen)
- [ ] Reviews only allowed after a Delivered order containing that product
- [ ] Product images upload to Cloudinary (admin panel)
- [ ] Admin dashboard shows real stats from DB via `/api/dashboard/stats`
- [ ] All tables and relationships match the ER diagram from the proposal
- [ ] `README.md` has full setup instructions with default login credentials
- [ ] `.env.example` present with all required keys
- [ ] No hardcoded secrets anywhere in the codebase
