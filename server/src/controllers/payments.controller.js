const mongoose = require("mongoose");
const { Order, Payment } = require("../models");

const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY;
const KHALTI_BASE_URL =
  process.env.KHALTI_BASE_URL || "https://dev.khalti.com/api/v2";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

async function khaltiRequest(path, body) {
  const response = await fetch(`${KHALTI_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Key ${KHALTI_SECRET_KEY}`,
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

async function getByOrderId(req, res, next) {
  try {
    const orderId = req.params.orderId;
    if (!mongoose.Types.ObjectId.isValid(orderId))
      return res.status(400).json({ message: "Invalid order id" });

    const order = await Order.findById(orderId).lean();
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (req.user.role !== "admin" && order.user.toString() !== req.user.user_id)
      return res.status(403).json({ message: "Forbidden" });

    const payment = await Payment.findOne({ order: order._id }).lean();
    res.json({ payment: payment || null });
  } catch (err) {
    next(err);
  }
}

async function mockPay(req, res, next) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const orderId = req.params.orderId;
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Invalid order id" });
    }

    const order = await Order.findById(orderId).session(session);
    if (!order) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Order not found" });
    }
    if (
      req.user.role !== "admin" &&
      order.user.toString() !== req.user.user_id
    ) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({ message: "Forbidden" });
    }

    await Payment.findOneAndUpdate(
      { order: order._id },
      { payment_status: "Completed", paid_at: new Date() },
      { session },
    );
    if (order.status === "Pending") {
      order.status = "Processed";
      await order.save({ session });
    }

    await session.commitTransaction();
    session.endSession();
    res.json({ message: "Payment completed" });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
}

async function initiateKhaltiPayment(req, res, next) {
  try {
    const orderId = req.params.orderId;
    if (!mongoose.Types.ObjectId.isValid(orderId))
      return res.status(400).json({ message: "Invalid order id" });

    const order = await Order.findById(orderId).lean();
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (req.user.role !== "admin" && order.user.toString() !== req.user.user_id)
      return res.status(403).json({ message: "Forbidden" });

    const existingPayment = await Payment.findOne({ order: order._id }).lean();
    if (existingPayment?.payment_status === "Completed")
      return res.status(400).json({ message: "Order is already paid" });

    const amountInPaisa = Math.round(Number(order.total_amount) * 100);
    if (!amountInPaisa || amountInPaisa < 100)
      return res.status(400).json({ message: "Invalid order amount" });

    const shipping = order.shipping_address || {};
    const rawPhone = String(shipping.phone || "").replace(/\D/g, "");
    const phone = /^9\d{9}$/.test(rawPhone) ? rawPhone : "9800000000";

    const payload = {
      return_url: `${CLIENT_URL}/payment/result`,
      website_url: CLIENT_URL,
      amount: amountInPaisa,
      purchase_order_id: order._id.toString(),
      purchase_order_name: `ShoeStore Order #${order._id.toString().slice(-8)}`,
      customer_info: {
        name: shipping.full_name || req.user.name || "ShoeStore Customer",
        email: req.user.email || "customer@example.com",
        phone,
      },
    };

    const { ok, data } = await khaltiRequest("/epayment/initiate/", payload);

    if (!ok || !data.pidx) {
      return res.status(400).json({
        message:
          data?.detail ||
          data?.error_key ||
          "Unable to initiate Khalti payment",
      });
    }

    await Payment.findOneAndUpdate(
      { order: order._id },
      { khalti_pidx: data.pidx, payment_method: "Khalti" },
      { upsert: true },
    );

    res.json({
      payment_url: data.payment_url,
      pidx: data.pidx,
      amount: order.total_amount,
    });
  } catch (err) {
    next(err);
  }
}

async function verifyKhaltiPayment(req, res, next) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { pidx } = req.body || {};
    if (!pidx) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "pidx is required" });
    }

    const payment = await Payment.findOne({ khalti_pidx: pidx }).session(
      session,
    );
    if (!payment) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Payment not found" });
    }

    const order = await Order.findById(payment.order).session(session);
    if (!order) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Order not found" });
    }
    if (
      req.user.role !== "admin" &&
      order.user.toString() !== req.user.user_id
    ) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({ message: "Forbidden" });
    }

    const { ok, data } = await khaltiRequest("/epayment/lookup/", { pidx });

    if (!ok) {
      await session.abortTransaction();
      session.endSession();
      return res
        .status(400)
        .json({ message: data?.detail || "Unable to verify payment" });
    }

    const inProgressStatuses = ["Pending", "Initiated"];

    if (data.status !== "Completed") {
      payment.payment_status = inProgressStatuses.includes(data.status)
        ? "Pending"
        : "Failed";
      await payment.save({ session });
      await session.commitTransaction();
      session.endSession();
      return res.status(400).json({
        message: `Khalti payment status: ${data.status || "Unknown"}`,
      });
    }

    payment.payment_status = "Completed";
    payment.paid_at = new Date();
    payment.payment_method = "Khalti";
    payment.khalti_transaction_id = data.transaction_id || null;
    await payment.save({ session });

    if (order.status === "Pending") {
      order.status = "Processed";
      await order.save({ session });
    }

    await session.commitTransaction();
    session.endSession();
    res.json({ message: "Payment verified successfully" });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
}

async function myTransactions(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user.user_id })
      .select("_id")
      .lean();
    const orderIds = orders.map((o) => o._id);

    const payments = await Payment.find({ order: { $in: orderIds } })
      .sort({ created_at: -1 })
      .populate({ path: "order", select: "total_amount status order_date" })
      .lean();

    res.json({
      transactions: payments.map((p) => ({
        transaction_id: p._id.toString(),
        order_id: p.order?._id?.toString() ?? null,
        order_status: p.order?.status ?? null,
        order_date: p.order?.order_date ?? null,
        amount: p.amount,
        payment_status: p.payment_status,
        payment_method: p.payment_method,
        paid_at: p.paid_at,
        khalti_pidx: p.khalti_pidx,
        khalti_transaction_id: p.khalti_transaction_id,
        created_at: p.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  mockPay,
  getByOrderId,
  initiateKhaltiPayment,
  verifyKhaltiPayment,
  myTransactions,
};
