const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    category_name: { type: String, required: true, trim: true },
    description: { type: String, default: null },
  },
  { timestamps: false },
);

module.exports = mongoose.model("Category", categorySchema);
