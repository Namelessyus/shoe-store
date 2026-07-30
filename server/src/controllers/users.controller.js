const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { User, Order } = require("../models");

async function listCustomers(req, res, next) {
  try {
    const customers = await User.aggregate([
      { $match: { role: "customer" } },
      {
        $lookup: {
          from: "orders",
          localField: "_id",
          foreignField: "user",
          as: "orders",
        },
      },
      {
        $project: {
          user_id: { $toString: "$_id" },
          name: 1,
          email: 1,
          role: 1,
          created_at: 1,
          is_deleted: { $ifNull: ["$is_deleted", false] },
          deleted_at: 1,
          order_count: { $size: "$orders" },
        },
      },
      { $sort: { created_at: -1 } },
    ]);

    res.json({ customers });
  } catch (err) {
    next(err);
  }
}

async function getCustomerDetail(req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid user id" });

    const user = await User.findById(id).lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    const orders = await Order.find({ user: user._id })
      .sort({ order_date: -1 })
      .select("total_amount status order_date")
      .lean();

    res.json({
      customer: {
        user_id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
        is_deleted: Boolean(user.is_deleted),
        deleted_at: user.deleted_at || null,
      },
      orders: orders.map((order) => ({
        order_id: order._id.toString(),
        total_amount: order.total_amount,
        status: order.status,
        order_date: order.order_date,
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.body || {};
    if (!name && !email)
      return res.status(400).json({ message: "No changes provided" });

    if (email) {
      const existing = await User.findOne({
        email,
        _id: { $ne: req.user.user_id },
      }).lean();
      if (existing)
        return res.status(409).json({ message: "Email already in use" });
    }

    await User.findByIdAndUpdate(req.user.user_id, {
      ...(typeof name !== "undefined" ? { name } : {}),
      ...(typeof email !== "undefined" ? { email } : {}),
    });

    res.json({ message: "Profile updated" });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { old_password, new_password } = req.body || {};
    if (!old_password || !new_password)
      return res.status(400).json({ message: "Missing required fields" });

    const user = await User.findById(req.user.user_id).select("password");
    if (!user) return res.status(404).json({ message: "User not found" });

    const ok = await bcrypt.compare(old_password, user.password);
    if (!ok)
      return res.status(400).json({ message: "Old password is incorrect" });

    const hashed = await bcrypt.hash(new_password, 10);
    user.password = hashed;
    await user.save();

    res.json({ message: "Password updated" });
  } catch (err) {
    next(err);
  }
}

async function deleteCustomer(req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid user id" });

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role !== "customer")
      return res.status(400).json({ message: "Only customer accounts can be deleted here" });

    user.is_deleted = true;
    user.deleted_at = new Date();
    await user.save();

    res.json({ message: "Customer deleted" });
  } catch (err) {
    next(err);
  }
}

async function restoreCustomer(req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid user id" });

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.is_deleted = false;
    user.deleted_at = null;
    await user.save();

    res.json({ message: "Customer restored" });
  } catch (err) {
    next(err);
  }
}

async function deleteMe(req, res, next) {
  try {
    const { password } = req.body || {};
    if (!password)
      return res.status(400).json({ message: "Password is required to delete your account" });

    const user = await User.findById(req.user.user_id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "Password is incorrect" });

    user.is_deleted = true;
    user.deleted_at = new Date();
    await user.save();

    res.clearCookie("token", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    res.json({ message: "Account deleted" });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listCustomers,
  getCustomerDetail,
  updateProfile,
  changePassword,
  deleteCustomer,
  restoreCustomer,
  deleteMe,
};
