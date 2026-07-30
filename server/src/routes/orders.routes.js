const router = require("express").Router();
const { verifyToken, requireAdmin } = require("../middleware/auth");
const ordersController = require("../controllers/orders.controller");

router.get("/", verifyToken, requireAdmin, ordersController.listAll);
router.get("/my", verifyToken, ordersController.listMine);
router.get("/:id", verifyToken, ordersController.getById);
router.post("/", verifyToken, ordersController.create);
router.patch("/:id/status", verifyToken, requireAdmin, ordersController.updateStatus);
router.delete("/:id", verifyToken, ordersController.cancel);

module.exports = router;

