const router = require("express").Router();
const { verifyToken, requireAdmin } = require("../middleware/auth");
const categoriesController = require("../controllers/categories.controller");

router.get("/", categoriesController.list);
router.post("/", verifyToken, requireAdmin, categoriesController.create);
router.put("/:id", verifyToken, requireAdmin, categoriesController.update);
router.delete("/:id", verifyToken, requireAdmin, categoriesController.remove);

module.exports = router;

