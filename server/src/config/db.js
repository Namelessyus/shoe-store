const mongoose = require("mongoose");

async function connectDB() {
  if (mongoose.connection.readyState === 1) return;

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("Missing required env var: MONGO_URI");
  }

  await mongoose.connect(process.env.MONGO_URI, { family: 4 });

  return mongoose.connection;
}

module.exports = { connectDB };
