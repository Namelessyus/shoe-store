const router = require("express").Router();
const { verifyToken, requireAdmin } = require("../middleware/auth");
const usersController = require("../controllers/users.controller");

router.get("/", verifyToken, requireAdmin, usersController.listCustomers);
router.get("/:id", verifyToken, requireAdmin, usersController.getCustomerDetail);
router.put("/me/profile", verifyToken, usersController.updateProfile);
router.put("/me/password", verifyToken, usersController.changePassword);

module.exports = router;

