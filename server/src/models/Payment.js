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
    // Raw callback payloads received from the payment gateway, kept for
    // record-keeping and verification purposes. Each entry captures the
    // request method used (GET or POST) and the decoded data received.
    gateway_callbacks: {
      type: [
        {
          method: { type: String, enum: ["GET", "POST"], required: true },
          data: { type: mongoose.Schema.Types.Mixed, default: {} },
          received_at: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
);

module.exports = mongoose.model("Payment", paymentSchema);
