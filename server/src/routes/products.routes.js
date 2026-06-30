const router = require("express").Router();
const { verifyToken, requireAdmin } = require("../middleware/auth");
const { optionalAuth } = require("../middleware/optionalAuth");
const { upload } = require("../middleware/upload");
const productsController = require("../controllers/products.controller");

router.get("/", optionalAuth, productsController.list);
router.get("/:id", productsController.getById);
router.post("/", verifyToken, requireAdmin, upload.single("image"), productsController.create);
router.put("/:id", verifyToken, requireAdmin, upload.single("image"), productsController.update);
router.delete("/:id", verifyToken, requireAdmin, productsController.softDelete);

module.exports = router;
