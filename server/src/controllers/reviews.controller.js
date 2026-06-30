const mongoose = require("mongoose");
const { Order, Review } = require("../models");

async function canReview(userId, productId) {
  return Order.exists({
    user: userId,
    status: "Delivered",
    "items.product": productId,
  });
}

async function create(req, res, next) {
  try {
    const productId = req.params.productId;
    const { rating, comment } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(productId))
      return res.status(400).json({ message: "Invalid product id" });
    const r = Number(rating);
    if (!r || r < 1 || r > 5)
      return res.status(400).json({ message: "rating must be 1-5" });

    const ok = await canReview(req.user.user_id, productId);
    if (!ok)
      return res
        .status(403)
        .json({
          message:
            "You can only review after a Delivered order containing this product",
        });

    try {
      const review = await Review.create({
        product: productId,
        user: req.user.user_id,
        rating: r,
        comment: comment || null,
      });
      res.status(201).json({ review_id: review._id.toString() });
    } catch (err) {
      if (err.code === 11000)
        return res
          .status(409)
          .json({ message: "You already reviewed this product" });
      throw err;
    }
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const reviewId = req.params.reviewId;
    const { rating, comment } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(reviewId))
      return res.status(400).json({ message: "Invalid review id" });
    const r = typeof rating === "undefined" ? null : Number(rating);
    if (r !== null && (r < 1 || r > 5))
      return res.status(400).json({ message: "rating must be 1-5" });

    const review = await Review.findById(reviewId);
    if (!review) return res.status(404).json({ message: "Review not found" });
    if (
      req.user.role !== "admin" &&
      review.user.toString() !== req.user.user_id
    )
      return res.status(403).json({ message: "Forbidden" });

    if (r !== null) review.rating = r;
    if (typeof comment !== "undefined") review.comment = comment;
    await review.save();
    res.json({ message: "Review updated" });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const reviewId = req.params.reviewId;
    if (!mongoose.Types.ObjectId.isValid(reviewId))
      return res.status(400).json({ message: "Invalid review id" });

    const review = await Review.findById(reviewId);
    if (!review) return res.status(404).json({ message: "Review not found" });
    if (
      req.user.role !== "admin" &&
      review.user.toString() !== req.user.user_id
    )
      return res.status(403).json({ message: "Forbidden" });

    await review.deleteOne();
    res.json({ message: "Review deleted" });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, update, remove };
