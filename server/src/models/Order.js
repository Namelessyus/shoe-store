const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    total_amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Pending", "Processed", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
    shipping_address: { type: mongoose.Schema.Types.Mixed, default: null },
    billing_address: { type: mongoose.Schema.Types.Mixed, default: null },
    items: { type: [orderItemSchema], default: [] },
  },
  { timestamps: { createdAt: "order_date", updatedAt: false } },
);

module.exports = mongoose.model("Order", orderSchema);
