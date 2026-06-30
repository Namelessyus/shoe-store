const router = require("express").Router();
const { verifyToken, requireAdmin } = require("../middleware/auth");
const dashboardController = require("../controllers/dashboard.controller");

router.get("/stats", verifyToken, requireAdmin, dashboardController.stats);

module.exports = router;

