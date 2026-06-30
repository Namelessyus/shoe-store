const router = require("express").Router();
const { verifyToken } = require("../middleware/auth");
const authController = require("../controllers/auth.controller");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/logout", authController.logout);
router.get("/me", verifyToken, authController.me);

module.exports = router;

