require("dotenv").config({
  path: require("path").join(__dirname, "..", ".env"),
});

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { connectDB } = require("../src/config/db");
const {
  Category,
  Product,
  User,
  Order,
  Payment,
  Review,
} = require("../src/models");

function requireEnv(name) {
  const val = process.env[name];
  if (!val) {
    const err = new Error(
      `Missing required env var: ${name}. Did you copy server/.env.example to server/.env and fill it in?`,
    );
    err.status = 500;
    throw err;
  }
  return val;
}

async function main() {
  requireEnv("MONGO_URI");
  await connectDB();

  await Promise.all([
    Review.deleteMany({}),
    Payment.deleteMany({}),
    Order.deleteMany({}),
    Product.deleteMany({}),
    Category.deleteMany({}),
    User.deleteMany({}),
  ]);

  await Category.create([
    { category_name: "Sports", description: "Performance and running shoes" },
    { category_name: "Casual", description: "Everyday lifestyle sneakers" },
    { category_name: "Formal", description: "Dress shoes and boots" },
  ]);

  const adminHash = await bcrypt.hash("admin123", 10);
  const custHash = await bcrypt.hash("customer123", 10);
  await User.create([
    {
      name: "Admin User",
      email: "admin@shoestore.com",
      password: adminHash,
      role: "admin",
    },
    {
      name: "Priya Thapa",
      email: "priya@example.com",
      password: custHash,
      role: "customer",
    },
    {
      name: "Rahul Karki",
      email: "rahul@example.com",
      password: custHash,
      role: "customer",
    },
  ]);

  // No demo products/orders/reviews are seeded anymore — add real products
  // through the admin panel (Admin > Products) with your own photos.

  // eslint-disable-next-line no-console
  console.log("✅ Seed completed successfully.");
  // eslint-disable-next-line no-console
  console.log("Admin login: admin@shoestore.com / admin123");
  // eslint-disable-next-line no-console
  console.log("Demo customer logins: priya@example.com / rahul@example.com, password: customer123");
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("❌ Seed failed:", err);
  process.exitCode = 1;
});
