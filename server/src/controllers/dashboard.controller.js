const { Order, Payment, User, Product } = require("../models");

async function stats(req, res, next) {
  try {
    const revenueResult = await Payment.aggregate([
      { $match: { payment_status: "Completed" } },
      { $group: { _id: null, revenue: { $sum: "$amount" } } },
    ]);
    const revenue = Number(revenueResult[0]?.revenue || 0);

    const orders = await Order.countDocuments();
    const customers = await User.countDocuments({ role: "customer" });
    const low_stock = await Product.countDocuments({
      stock: { $lte: 5 },
      is_active: true,
    });

    const ordersByStatus = await Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $project: { status: "$_id", count: 1, _id: 0 } },
    ]);

    const recentOrdersRaw = await Order.find()
      .sort({ order_date: -1 })
      .limit(10)
      .populate({ path: "user", select: "name email" })
      .lean();

    const recent_orders = recentOrdersRaw.map((order) => ({
      order_id: order._id.toString(),
      total_amount: order.total_amount,
      status: order.status,
      order_date: order.order_date,
      name: order.user?.name ?? null,
      email: order.user?.email ?? null,
    }));

    const revenueByMonth = await Payment.aggregate([
      { $match: { payment_status: "Completed", paid_at: { $ne: null } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$paid_at" } },
          revenue: { $sum: "$amount" },
        },
      },
      { $project: { month: "$_id", revenue: 1, _id: 0 } },
      { $sort: { month: 1 } },
    ]);

    res.json({
      revenue,
      orders,
      customers,
      low_stock,
      orders_by_status: ordersByStatus,
      revenue_by_month: revenueByMonth,
      recent_orders,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { stats };
