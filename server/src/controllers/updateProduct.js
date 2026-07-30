const Product = require("../models/Product");
const { cloudinary } = require("../middleware/upload");

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const {
      name,
      description,
      price,
      stock,
      category_id,
      is_active,
    } = req.body;

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (stock !== undefined) product.stock = Number(stock);

    if (category_id !== undefined) {
      product.category = category_id || null;
    }

    if (is_active !== undefined) {
      product.is_active =
        is_active === true || is_active === "true";
    }

    // Replace image if a new one is uploaded
    if (req.file) {
      if (product.cloudinary_public_id) {
        try {
          await cloudinary.uploader.destroy(product.cloudinary_public_id);
        } catch (err) {
          console.log("Cloudinary delete failed:", err.message);
        }
      }

      product.image_url = req.file.path;
      product.cloudinary_public_id = req.file.filename;
    }

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};