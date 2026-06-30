const mongoose = require("mongoose");
const crypto = require("crypto");
const { Order, Payment } = require("../models");

const ESEWA_PRODUCT_CODE = process.env.ESEWA_PRODUCT_CODE || "EPAYTEST";
const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q(";
const ESEWA_FORM_URL =
  process.env.ESEWA_FORM_URL ||
  "https://rc-epay.esewa.com.np/api/epay/main/v2/form";
const ESEWA_STATUS_URL =
  process.env.ESEWA_STATUS_URL ||
  "https://uat.esewa.com.np/api/epay/transaction/status/";

function generateSignature(fields, signedFieldNames) {
  const message = signedFieldNames
    .split(",")
    .map((key) => `${key}=${fields[key]}`)
    .join(",");
  return crypto
    .createHmac("sha256", ESEWA_SECRET_KEY)
    .update(message)
    .digest("base64");
}

function verifyEsewaResponseSignature(decoded) {
  if (!decoded || !decoded.signed_field_names || !decoded.signature)
    return false;
  const fieldNames = decoded.signed_field_names.split(",");
  const message = fieldNames.map((key) => `${key}=${decoded[key]}`).join(",");
  const expected = crypto
    .createHmac("sha256", ESEWA_SECRET_KEY)
    .update(message)
    .digest("base64");
  return expected === decoded.signature;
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

async function getEsewaPayload(req, res, next) {
  try {
    const orderId = req.params.orderId;
    if (!mongoose.Types.ObjectId.isValid(orderId))
      return res.status(400).json({ message: "Invalid order id" });

    const order = await Order.findById(orderId).lean();
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (req.user.role !== "admin" && order.user.toString() !== req.user.user_id)
      return res.status(403).json({ message: "Forbidden" });

    const amount = Number(order.total_amount);
    const taxAmount = 0;
    const serviceCharge = 0;
    const deliveryCharge = 0;
    const totalAmount = amount + taxAmount + serviceCharge + deliveryCharge;
    const transactionUuid = `${orderId}-${Date.now()}`;
    const signedFieldNames = "total_amount,transaction_uuid,product_code";

    const fields = {
      amount: amount.toString(),
      tax_amount: taxAmount.toString(),
      total_amount: totalAmount.toString(),
      transaction_uuid: transactionUuid,
      product_code: ESEWA_PRODUCT_CODE,
      product_service_charge: serviceCharge.toString(),
      product_delivery_charge: deliveryCharge.toString(),
      success_url: `${process.env.CLIENT_URL}/payment/result`,
      failure_url: `${process.env.CLIENT_URL}/payment/result`,
      signed_field_names: signedFieldNames,
    };

    const signature = generateSignature(fields, signedFieldNames);

    await Payment.findOneAndUpdate(
      { order: order._id },
      { transaction_uuid: transactionUuid },
    );

    res.json({
      formUrl: ESEWA_FORM_URL,
      fields: { ...fields, signature },
    });
  } catch (err) {
    next(err);
  }
}

async function verifyPaymentV2(req, res, next) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const decoded = req.body || {};
    const { transaction_uuid, total_amount, status } = decoded;

    if (!transaction_uuid || !total_amount || !status) {
      await session.abortTransaction();
      session.endSession();
      return res
        .status(400)
        .json({ message: "Missing payment verification fields" });
    }

    if (!verifyEsewaResponseSignature(decoded)) {
      await session.abortTransaction();
      session.endSession();
      return res
        .status(400)
        .json({ message: "Signature mismatch — possible tampering" });
    }

    const orderId = transaction_uuid.split("-")[0];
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

    const statusUrl = `${ESEWA_STATUS_URL}?product_code=${ESEWA_PRODUCT_CODE}&total_amount=${total_amount}&transaction_uuid=${transaction_uuid}`;
    const response = await fetch(statusUrl);
    const statusData = await response.json();

    if (statusData.status !== "COMPLETE") {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        message: `eSewa payment status: ${statusData.status || "UNKNOWN"}`,
      });
    }

    await Payment.findOneAndUpdate(
      { order: order._id },
      {
        payment_status: "Completed",
        paid_at: new Date(),
        payment_method: "eSewa",
        esewa_ref_id: statusData.refId || null,
      },
      { session },
    );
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

module.exports = {
  mockPay,
  getByOrderId,
  getEsewaPayload,
  verifyPaymentV2,
};
