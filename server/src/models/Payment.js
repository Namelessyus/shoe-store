const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true,
    },
    amount: { type: Number, required: true },
    payment_status: {
      type: String,
      enum: ["Pending", "Completed", "Failed"],
      default: "Pending",
    },
    payment_method: { type: String, default: "Mock Payment" },
    paid_at: { type: Date, default: null },
  },
  { timestamps: false },
);

module.exports = mongoose.model("Payment", paymentSchema);
