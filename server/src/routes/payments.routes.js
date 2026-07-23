const router = require("express").Router();
const { verifyToken } = require("../middleware/auth");
const paymentsController = require("../controllers/payments.controller");

router.get("/history/my", verifyToken, paymentsController.myTransactions);
router.get("/:orderId", verifyToken, paymentsController.getByOrderId);
router.post("/:orderId/mock-pay", verifyToken, paymentsController.mockPay);
router.post(
  "/:orderId/khalti-initiate",
  verifyToken,
  paymentsController.initiateKhaltiPayment,
);
router.post("/verify", verifyToken, paymentsController.verifyKhaltiPayment);

module.exports = router;
