const router = require("express").Router();
const { verifyToken } = require("../middleware/auth");
const reviewsController = require("../controllers/reviews.controller");

router.post("/:productId", verifyToken, reviewsController.create);
router.put("/:reviewId", verifyToken, reviewsController.update);
router.delete("/:reviewId", verifyToken, reviewsController.remove);

module.exports = router;

