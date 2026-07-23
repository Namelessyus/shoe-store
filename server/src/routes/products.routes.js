const router = require("express").Router();
const { verifyToken, requireAdmin } = require("../middleware/auth");
const { optionalAuth } = require("../middleware/optionalAuth");
const { upload } = require("../middleware/upload");
const productsController = require("../controllers/products.controller");
const productController = require("../controllers/updateProduct");

router.get("/", optionalAuth, productsController.list);
router.get("/:id", productsController.getById);
router.post("/", verifyToken, requireAdmin, upload.single("image"), productsController.create);
router.put("/:id", verifyToken, requireAdmin, upload.single("image"), productsController.update);
// router.delete("/:id", verifyToken, requireAdmin, productsController.softDelete);
router.put("/:id", verifyToken, requireAdmin, upload.single("image"), productController.updateProduct);
module.exports = router;
