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
    payment_method: { type: String, default: "Khalti" },
    paid_at: { type: Date, default: null },
    // Khalti ePayment (KPG-2) identifiers
    khalti_pidx: { type: String, default: null },
    khalti_transaction_id: { type: String, default: null },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

module.exports = mongoose.model("Payment", paymentSchema);
