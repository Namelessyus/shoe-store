const mongoose = require("mongoose");
const { Order, Product, Payment } = require("../models");

function parsePagination(query) {
  const page = Math.max(1, Number(query.page || 1));
  const limit = Math.min(50, Math.max(1, Number(query.limit || 10)));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

async function listAll(req, res, next) {
  try {
    const { status } = req.query;
    const { page, limit, offset } = parsePagination(req.query);
    const match = {};
    if (status) match.status = status;

    const total = await Order.countDocuments(match);
    const orders = await Order.find(match)
      .sort({ order_date: -1 })
      .skip(offset)
      .limit(limit)
      .populate({ path: "user", select: "name email" })
      .lean();

    res.json({
      orders: orders.map((order) => ({
        order_id: order._id.toString(),
        total_amount: order.total_amount,
        status: order.status,
        order_date: order.order_date,
        shipping_address: order.shipping_address,
        billing_address: order.billing_address,
        user_id: order.user?._id?.toString() ?? null,
        name: order.user?.name ?? null,
        email: order.user?.email ?? null,
      })),
      total,
      page,
      limit,
    });
  } catch (err) {
    next(err);
  }
}

async function listMine(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user.user_id })
      .sort({ order_date: -1 })
      .populate({ path: "items.product", select: "name image_url" })
      .lean();

    res.json({
      orders: orders.map((order) => ({
        order_id: order._id.toString(),
        total_amount: order.total_amount,
        status: order.status,
        order_date: order.order_date,
        shipping_address: order.shipping_address,
        billing_address: order.billing_address,
        items: order.items.map((item) => ({
          order_item_id: item._id.toString(),
          product_id: item.product?._id?.toString() ?? null,
          quantity: item.quantity,
          price: item.price,
          product_name: item.product?.name ?? null,
          image_url: item.product?.image_url ?? null,
        })),
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid order id" });

    const order = await Order.findById(id)
      .populate({ path: "user", select: "name email" })
      .populate({ path: "items.product", select: "name image_url" })
      .lean();
    if (!order) return res.status(404).json({ message: "Order not found" });

    const isAdmin = req.user.role === "admin";
    const orderOwnerId = order.user?._id?.toString() ?? order.user?.toString();
    if (!isAdmin && orderOwnerId !== req.user.user_id)
      return res.status(403).json({ message: "Forbidden" });

    const payment = await Payment.findOne({ order: order._id }).lean();

    res.json({
      order: {
        order_id: order._id.toString(),
        total_amount: order.total_amount,
        status: order.status,
        order_date: order.order_date,
        shipping_address: order.shipping_address,
        billing_address: order.billing_address,
        user_id: order.user?._id?.toString() ?? null,
        name: order.user?.name ?? null,
        email: order.user?.email ?? null,
      },
      items: order.items.map((item) => ({
        order_item_id: item._id.toString(),
        product_id: item.product?._id?.toString() ?? null,
        quantity: item.quantity,
        price: item.price,
        product_name: item.product?.name ?? null,
        image_url: item.product?.image_url ?? null,
      })),
      payment: payment || null,
    });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { items, shipping_address, billing_address } = req.body || {};
    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: "items are required" });
    if (!shipping_address)
      return res.status(400).json({ message: "shipping_address is required" });

    const productIds = items.map((item) => item.product_id).filter(Boolean);
    if (productIds.length !== items.length)
      return res.status(400).json({ message: "Invalid items" });

    const products = await Product.find({ _id: { $in: productIds } })
      .session(session)
      .lean();
    const byId = Object.fromEntries(
      products.map((product) => [product._id.toString(), product]),
    );

    let total = 0;
    for (const item of items) {
      const pid = item.product_id;
      const qty = Number(item.quantity);
      if (!qty || qty < 1)
        return res.status(400).json({ message: "Invalid quantity" });
      const prod = byId[pid];
      if (!prod || !prod.is_active)
        return res.status(400).json({ message: "Product not available" });
      if (prod.stock < qty)
        return res.status(400).json({ message: "Insufficient stock" });
      total += Number(prod.price) * qty;
    }

    const order = await Order.create(
      [
        {
          user: req.user.user_id,
          total_amount: total,
          status: "Pending",
          shipping_address,
          billing_address: billing_address || shipping_address,
          items: items.map((item) => ({
            product: item.product_id,
            quantity: Number(item.quantity),
            price: Number(byId[item.product_id].price),
          })),
        },
      ],
      { session },
    );

    const orderDoc = order[0];

    for (const item of items) {
      const qty = Number(item.quantity);
      const result = await Product.updateOne(
        { _id: item.product_id, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { session },
      );
      if (result.modifiedCount === 0) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: "Insufficient stock" });
      }
    }

    await Payment.create(
      [
        {
          order: orderDoc._id,
          amount: total,
          payment_status: "Pending",
          payment_method: "Khalti",
          paid_at: null,
        },
      ],
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ order_id: orderDoc._id.toString() });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
}

async function updateStatus(req, res, next) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const id = req.params.id;
    const { status } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid order id" });
    if (!status) return res.status(400).json({ message: "status is required" });

    const order = await Order.findById(id).session(session);
    if (!order) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save({ session });

    if (status === "Delivered") {
      await Payment.findOneAndUpdate(
        { order: order._id },
        { payment_status: "Completed", paid_at: new Date() },
        { session },
      );
    }

    await session.commitTransaction();
    session.endSession();
    res.json({ message: "Order status updated" });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
}

async function cancel(req, res, next) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid order id" });

    const order = await Order.findById(id).session(session);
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
    if (order.status !== "Pending") {
      await session.abortTransaction();
      session.endSession();
      return res
        .status(400)
        .json({ message: "Only Pending orders can be cancelled" });
    }

    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } },
        { session },
      );
    }

    order.status = "Cancelled";
    await order.save({ session });

    await session.commitTransaction();
    session.endSession();
    res.json({ message: "Order cancelled" });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
}

module.exports = { listAll, listMine, getById, create, updateStatus, cancel };
