const mongoose = require("mongoose");
const { Category } = require("../models");

async function list(req, res, next) {
  try {
    const categories = await Category.find().sort({ category_name: 1 }).lean();
    res.json({
      categories: categories.map((category) => ({
        category_id: category._id.toString(),
        category_name: category.category_name,
        description: category.description,
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { category_name, description } = req.body || {};
    if (!category_name)
      return res.status(400).json({ message: "category_name is required" });

    const category = await Category.create({
      category_name,
      description: description || null,
    });
    res
      .status(201)
      .json({
        category_id: category._id.toString(),
        category_name: category.category_name,
        description: category.description,
      });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = req.params.id;
    const { category_name, description } = req.body || {};
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid category id" });

    const result = await Category.findByIdAndUpdate(
      id,
      {
        ...(typeof category_name !== "undefined" ? { category_name } : {}),
        ...(typeof description !== "undefined" ? { description } : {}),
      },
      { new: true },
    ).lean();

    if (!result) return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category updated" });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid category id" });

    const result = await Category.findByIdAndDelete(id).lean();
    if (!result) return res.status(404).json({ message: "Category not found" });
    res.json({ message: "Category deleted" });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove };
