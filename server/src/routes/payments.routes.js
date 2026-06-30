const router = require("express").Router();
const { verifyToken } = require("../middleware/auth");
const paymentsController = require("../controllers/payments.controller");

router.get("/:orderId", verifyToken, paymentsController.getByOrderId);
router.post("/:orderId/mock-pay", verifyToken, paymentsController.mockPay);
router.get(
  "/:orderId/esewa-payload",
  verifyToken,
  paymentsController.getEsewaPayload,
);
router.post("/verify", verifyToken, paymentsController.verifyPaymentV2);

module.exports = router;
