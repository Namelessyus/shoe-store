const mongoose = require("mongoose");
const { Product, Category, Review } = require("../models");
const { cloudinary } = require("../middleware/upload");

function parsePagination(query) {
  const page = Math.max(1, Number(query.page || 1));
  const limit = Math.min(50, Math.max(1, Number(query.limit || 10)));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

function sortToMongo(sort) {
  switch (sort) {
    case "price_asc":
      return { price: 1 };
    case "price_desc":
      return { price: -1 };
    case "newest":
    default:
      return { created_at: -1 };
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function list(req, res, next) {
  try {
    const { category, search, sort } = req.query;
    const includeInactive =
      String(req.query.include_inactive || "") === "1" ||
      String(req.query.include_inactive || "") === "true";
    const { page, limit, offset } = parsePagination(req.query);
    const isAdmin = req.user?.role === "admin";

    const match = {};
    if (!(isAdmin && includeInactive)) {
      match.is_active = true;
    }
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      match.$or = [{ name: regex }, { description: regex }];
    }
    if (category) {
      const categoryDoc = await Category.findOne({
        category_name: category,
      }).lean();
      if (!categoryDoc) {
        return res.json({ products: [], total: 0, page, limit });
      }
      match.category = categoryDoc._id;
    }

    const total = await Product.countDocuments(match);
    const products = await Product.aggregate([
      { $match: match },
      {
        $lookup: {
          from: "categories",
          localField: "category",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "reviews",
          localField: "_id",
          foreignField: "product",
          as: "reviews",
        },
      },
      {
        $addFields: {
          avg_rating: {
            $cond: [
              { $gt: [{ $size: "$reviews" }, 0] },
              { $avg: "$reviews.rating" },
              0,
            ],
          },
          review_count: { $size: "$reviews" },
        },
      },
      {
        $project: {
          reviews: 0,
        },
      },
      { $sort: sortToMongo(sort) },
      { $skip: offset },
      { $limit: limit },
    ]);

    const normalized = products.map((product) => ({
      product_id: product._id.toString(),
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      image_url: product.image_url,
      is_active: product.is_active,
      created_at: product.created_at,
      category_id: product.category?._id?.toString() ?? null,
      category_name: product.category?.category_name ?? null,
      avg_rating: Number(product.avg_rating || 0),
      review_count: Number(product.review_count || 0),
    }));

    res.json({ products: normalized, total, page, limit });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid product id" });

    const product = await Product.findById(id).populate("category").lean();
    if (!product) return res.status(404).json({ message: "Product not found" });

    const reviews = await Review.aggregate([
      { $match: { product: product._id } },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $sort: { created_at: -1 } },
      {
        $project: {
          review_id: { $toString: "$_id" },
          rating: 1,
          comment: 1,
          created_at: 1,
          user_id: { $toString: "$user._id" },
          reviewer_name: "$user.name",
        },
      },
    ]);

    res.json({
      product: {
        product_id: product._id.toString(),
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        image_url: product.image_url,
        is_active: product.is_active,
        created_at: product.created_at,
        cloudinary_public_id: product.cloudinary_public_id,
        category_id: product.category?._id?.toString() ?? null,
        category_name: product.category?.category_name ?? null,
      },
      reviews,
    });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { name, description, price, stock, category_id } = req.body || {};
    if (!name || typeof price === "undefined")
      return res.status(400).json({ message: "Missing required fields" });

    let category = null;
    if (
      typeof category_id !== "undefined" &&
      category_id !== null &&
      category_id !== ""
    ) {
      if (!mongoose.Types.ObjectId.isValid(category_id))
        return res.status(400).json({ message: "Invalid category id" });
      category = await Category.findById(category_id).lean();
      if (!category)
        return res.status(400).json({ message: "Category not found" });
    }

    const image_url = req.file?.path || null;
    const cloudinary_public_id = req.file?.filename || null;

    const product = await Product.create({
      name,
      description: description || null,
      price: Number(price),
      stock: Math.max(0, Number(stock || 0)),
      category: category ? category._id : null,
      image_url,
      cloudinary_public_id,
      is_active: true,
    });

    res.status(201).json({ product_id: product._id.toString() });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid product id" });

    const { name, description, price, stock, category_id, is_active } =
      req.body || {};
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (
      category_id !== undefined &&
      category_id !== null &&
      category_id !== ""
    ) {
      if (!mongoose.Types.ObjectId.isValid(category_id))
        return res.status(400).json({ message: "Invalid category id" });
      const category = await Category.findById(category_id).lean();
      if (!category)
        return res.status(400).json({ message: "Category not found" });
      product.category = category._id;
    } else if (category_id === null) {
      product.category = null;
    }

    if (req.file) {
      const existingPublicId = product.cloudinary_public_id;
      product.image_url = req.file.path;
      product.cloudinary_public_id = req.file.filename;
      if (existingPublicId) {
        try {
          await cloudinary.uploader.destroy(existingPublicId);
        } catch (e) {
          // ignore cloudinary deletion errors
        }
      }
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (stock !== undefined) product.stock = Math.max(0, Number(stock));
    if (is_active !== undefined)
      product.is_active = is_active === true || is_active === "true";

    await product.save();
    res.json({ message: "Product updated" });
  } catch (err) {
    next(err);
  }
}

async function softDelete(req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid product id" });

    const product = await Product.findByIdAndUpdate(
      id,
      { is_active: false },
      { new: true },
    ).lean();
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deactivated" });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, softDelete };
