const router = require("express").Router();
const { verifyToken, requireAdmin } = require("../middleware/auth");
const usersController = require("../controllers/users.controller");

router.get("/", verifyToken, requireAdmin, usersController.listCustomers);
router.get("/:id", verifyToken, requireAdmin, usersController.getCustomerDetail);
router.put("/me/profile", verifyToken, usersController.updateProfile);
router.put("/me/password", verifyToken, usersController.changePassword);
router.delete("/me", verifyToken, usersController.deleteMe);
router.delete("/:id", verifyToken, requireAdmin, usersController.deleteCustomer);
router.put("/:id/restore", verifyToken, requireAdmin, usersController.restoreCustomer);

module.exports = router;

