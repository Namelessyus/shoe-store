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

const DEMO_SHOE_IMAGES = [
  "Sneaker.jpg",
  "Running%20shoes.jpg",
  "Sneaker.png",
  "AsicsRunningShoes.JPG",
  "Green%20Sneaker%20%284576365833%29.jpg",
  "Sneakers%20_.jpg",
  "Boots_%2823033377656%29.jpg",
  "Worn%20shoe.jpg",
  "Fieldboots.jpg",
  "Nike%20Running%20Shoes.jpg",
  "K-Swiss%20Tubes%20Run%20100%20running%20shoe.JPG",
  "Running%20Shoes%20on%20hardwood%20floor%20%2827833845501%29.jpg",
  "Dress%20shoes.jpg",
  "Mens%20dress%20shoes.jpg",
  "Presidio%20Loafer.jpg",
  "Tassel%20loafers.jpg",
  "Oxford%20shoe1.jpg",
  "Oxford%20shoe1%20detail.jpg",
  "Ox%20shoe.jpg",
  "Loafers%20being%20worn.jpg",
  "Oxford_%28PSF%29.png",
  "Wingoxford.jpg",
  "Chukka%20boot.jpg",
  "Chukka%20boot%2C%20black%20leather.jpg",
  "Leather%20shoe%20%28FindID%20112005%29.jpg",
  "Patent%20leather%20shoes.jpg",
  "Leather%20shoes%204%20man.JPG",
  "A%20post%20medieval%20leather%20shoe%20%28FindID%20702708%29.jpg",
  "Geox%20Sneakers%20black%202025.jpg",
  "Black%20Converse%20sneakers.JPG",
].map(
  (fileName) =>
    `https://commons.wikimedia.org/wiki/Special:FilePath/${fileName}`,
);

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

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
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

  const categories = await Category.create([
    { category_name: "Sports", description: "Performance and running shoes" },
    { category_name: "Casual", description: "Everyday lifestyle sneakers" },
    { category_name: "Formal", description: "Dress shoes and boots" },
  ]);

  const categoryByName = Object.fromEntries(
    categories.map((category) => [category.category_name, category._id]),
  );

  const products = [
    [
      "Nike Air Max 270 (Women's)",
      "Women's lightweight daily trainer with large Air unit for all-day comfort.",
      8500,
      40,
      "Sports",
    ],
    [
      "adidas Ultraboost 22 (Women's)",
      "Women's high-performance running shoe with responsive Boost midsole.",
      12000,
      30,
      "Sports",
    ],
    [
      "PUMA Velocity Nitro 2 (Women's)",
      "Women's speed-focused running shoe with NITRO foam for responsive energy return.",
      7200,
      25,
      "Sports",
    ],
    [
      "New Balance Fresh Foam 1080v12 (Women's)",
      "Women's premium cushioned trainer for long-distance runs.",
      11500,
      20,
      "Sports",
    ],
    [
      "Brooks Ghost 14 (Women's)",
      "Women's balanced everyday trainer with soft cushioning for smooth transitions.",
      9800,
      22,
      "Sports",
    ],
    [
      "ASICS GEL-NIMBUS 24 (Women's)",
      "Women's maximum-cushion running shoe built for high-mileage comfort.",
      10500,
      18,
      "Sports",
    ],
    [
      "Saucony Ride 15 (Women's)",
      "Women's versatile daily trainer with responsive cushioning.",
      8900,
      26,
      "Sports",
    ],
    [
      "Reebok Floatride Energy 4 (Women's)",
      "Women's lightweight and responsive shoe for tempo and training days.",
      6500,
      35,
      "Sports",
    ],
    [
      "Under Armour HOVR Phantom 3 (Women's)",
      "Women's running shoe with energy return foam and comfortable upper.",
      9200,
      16,
      "Sports",
    ],
    [
      "HOKA Clifton 9 (Women's)",
      "Women's ultra-cushioned road runner ideal for easy and recovery runs.",
      11000,
      14,
      "Sports",
    ],
    [
      "Nike Air Force 1 '07 (Women's)",
      "Women's iconic low-top sneaker with classic clean leather upper.",
      7500,
      50,
      "Casual",
    ],
    [
      "adidas Stan Smith (Women's)",
      "Women's timeless tennis-inspired sneaker in sleek leather.",
      6800,
      45,
      "Casual",
    ],
    [
      "Vans Old Skool (Women's)",
      "Women's skate-inspired low-top with signature side stripe.",
      5500,
      60,
      "Casual",
    ],
    [
      "Converse Chuck Taylor All Star (Women's)",
      "Women's classic canvas sneaker with iconic silhouette.",
      4800,
      70,
      "Casual",
    ],
    [
      "PUMA Suede Classic XXI (Women's)",
      "Women's vintage-inspired suede sneaker with a clean profile.",
      5200,
      55,
      "Casual",
    ],
    [
      "New Balance 574 (Women's)",
      "Women's retro lifestyle sneaker with everyday comfort.",
      6200,
      40,
      "Casual",
    ],
    [
      "Reebok Classic Leather (Women's)",
      "Women's heritage leather sneaker with a soft, premium feel.",
      5800,
      35,
      "Casual",
    ],
    [
      "Skechers D'Lites (Women's)",
      "Women's chunky retro sneaker with cushioned insole comfort.",
      4500,
      65,
      "Casual",
    ],
    [
      "DC Shoes Court Graffik (Women's)",
      "Women's skate-style court shoe with durable suede and canvas.",
      5000,
      28,
      "Casual",
    ],
    [
      "Etnies Marana (Women's)",
      "Women's durable skate shoe with supportive insole for daily wear.",
      5600,
      24,
      "Casual",
    ],
    [
      "Clarks Desert Boot (Women's)",
      "Women's iconic suede chukka boot with crepe sole for smart-casual outfits.",
      9500,
      18,
      "Formal",
    ],
    [
      "Bata Oxford (Women's)",
      "Women's classic lace-up Oxford for office and formal wear.",
      4200,
      40,
      "Formal",
    ],
    [
      "Brogue Wingtip (Women's)",
      "Women's brogue wingtip with decorative perforations for a polished look.",
      3800,
      35,
      "Formal",
    ],
    [
      "Derby Lace-Up (Women's)",
      "Women's derby-style lace-up with cushioned insole comfort.",
      3500,
      30,
      "Formal",
    ],
    [
      "Hush Puppies Loafer (Women's)",
      "Women's soft loafer with padded comfort for daily office wear.",
      5500,
      25,
      "Formal",
    ],
    [
      "Leather Oxford (Women's)",
      "Women's durable leather Oxford with grippy sole for confident steps.",
      6000,
      20,
      "Formal",
    ],
    [
      "Cap-Toe Oxford (Women's)",
      "Women's cap-toe Oxford with a clean, professional finish.",
      8200,
      12,
      "Formal",
    ],
    [
      "Ecco Helsinki 2 (Women's)",
      "Women's lightweight premium leather dress shoe for long workdays.",
      11000,
      10,
      "Formal",
    ],
    [
      "Penny Loafer (Women's)",
      "Women's classic penny loafer with a modern, comfortable fit.",
      9800,
      8,
      "Formal",
    ],
    [
      "Rockport City Smart (Women's)",
      "Women's versatile dress shoe for commuting.",
      7500,
      15,
      "Formal",
    ],
  ];

  if (products.length > DEMO_SHOE_IMAGES.length) {
    throw new Error(
      `Not enough demo shoe images for seeding: have ${DEMO_SHOE_IMAGES.length}, need ${products.length}. Add more URLs to DEMO_SHOE_IMAGES.`,
    );
  }

  const productDocs = await Product.create(
    products.map(([name, description, price, stock, category]) => ({
      name,
      description,
      price,
      stock,
      category: categoryByName[category],
      image_url: DEMO_SHOE_IMAGES.shift(),
      cloudinary_public_id: null,
      is_active: true,
    })),
  );

  const adminHash = await bcrypt.hash("admin123", 10);
  const custHash = await bcrypt.hash("customer123", 10);
  const users = await User.create([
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

  const userByEmail = Object.fromEntries(
    users.map((user) => [user.email, user]),
  );

  const ordersToCreate = [
    { user: userByEmail["priya@example.com"], status: "Pending" },
    { user: userByEmail["priya@example.com"], status: "Processed" },
    { user: userByEmail["rahul@example.com"], status: "Shipped" },
    { user: userByEmail["rahul@example.com"], status: "Delivered" },
    { user: userByEmail["priya@example.com"], status: "Delivered" },
  ];

  const deliveredOrderItems = [];

  for (const orderDef of ordersToCreate) {
    const itemsCount = pick([1, 2, 3]);
    const items = [];
    const usedProductIds = new Set();

    while (items.length < itemsCount) {
      const product = pick(productDocs);
      if (usedProductIds.has(product._id.toString())) continue;
      usedProductIds.add(product._id.toString());
      const quantity = pick([1, 1, 2]);
      items.push({ product: product._id, quantity, price: product.price });
    }

    for (const item of items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: -item.quantity } },
      );
    }

    const order = await Order.create({
      user: orderDef.user._id,
      total_amount: items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      ),
      status: orderDef.status,
      shipping_address: {
        full_name: orderDef.user.name,
        phone: "9800000000",
        address: "Kathmandu",
        city: "Kathmandu",
      },
      items,
    });

    await Payment.create({
      order: order._id,
      amount: order.total_amount,
      payment_status:
        order.status === "Delivered" || order.status === "Shipped"
          ? "Completed"
          : "Pending",
      payment_method: "Mock Payment",
      paid_at:
        order.status === "Delivered" || order.status === "Shipped"
          ? new Date()
          : null,
    });

    if (order.status === "Delivered") {
      for (const item of items) {
        deliveredOrderItems.push({
          product: item.product,
          user: orderDef.user,
        });
      }
    }
  }

  const comments = [
    "Very comfortable and looks great.",
    "Good value for money.",
    "Fits true to size and feels premium.",
    "Nice cushioning for daily use.",
    "Stylish and durable so far.",
  ];

  const usedReviews = new Set();
  let inserted = 0;
  let attempts = 0;
  while (inserted < 10 && attempts < 100) {
    attempts += 1;
    const item = pick(deliveredOrderItems);
    if (!item) break;
    const reviewKey = `${item.product.toString()}_${item.user._id.toString()}`;
    if (usedReviews.has(reviewKey)) continue;

    await Review.create({
      product: item.product,
      user: item.user._id,
      rating: pick([3, 4, 5, 5]),
      comment: pick(comments),
    });

    usedReviews.add(reviewKey);
    inserted += 1;
  }

  // eslint-disable-next-line no-console
  console.log("✅ Seed completed successfully.");
  // eslint-disable-next-line no-console
  console.log("Admin login: admin@shoestore.com / admin123");
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("❌ Seed failed:", err);
  process.exitCode = 1;
});
