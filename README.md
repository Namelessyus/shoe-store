# ShoeStore

ShoeStore is a full-stack e-commerce web application where customers can browse, review, and purchase footwear, and administrators can manage products, inventory, and orders.

## Prerequisites

- Node.js >= 18
- MongoDB connection (local or Atlas)
- Cloudinary account (free tier)
- Git

## Setup (step by step)

1. Clone the repo
2. Backend setup:
   - `cd server && npm install && cp .env.example .env` → fill in `.env` (only run the `cp` once; running it again will overwrite your values)
   - `npm run seed` → seeds MongoDB with sample data
   - `npm run dev` → starts backend on port 5001
3. Frontend setup (new terminal):
   - `cd client && npm install && cp .env.example .env`
   - `npm run dev` → starts frontend on port 5173

## Default Credentials

| Role     | Email               | Password    |
| -------- | ------------------- | ----------- |
| Admin    | admin@shoestore.com | admin123    |
| Customer | priya@example.com   | customer123 |
| Customer | rahul@example.com   | customer123 |

## API Overview

- `/api/auth`
- `/api/products`
- `/api/categories`
- `/api/orders`
- `/api/payments`
- `/api/reviews`
- `/api/users`
- `/api/dashboard`

## Folder Structure

```
ShoeStore/
├── client/                      # React + Vite frontend
│   └── src/
│       ├── api/
│       ├── context/
│       ├── routes/
│       └── ui/
│           ├── layouts/
│           ├── pages/
│           └── shared/
└── server/                      # Node.js + Express backend
    ├── src/
    │   ├── config/
    │   ├── controllers/
    │   ├── middleware/
    │   └── routes/
    └── seeds/
```

## Notes

- Cloudinary images are placeholders in seed data — upload real images via the admin panel.
