const router = require("express").Router();
const { verifyToken, requireAdmin } = require("../middleware/auth");
const { optionalAuth } = require("../middleware/optionalAuth");
const paymentsController = require("../controllers/payments.controller");

// Server-side callback the payment gateway redirects the browser to after
// payment. Support both GET (Khalti's standard redirect) and POST for
// record-keeping, and use optionalAuth since this is a direct browser
// navigation rather than an authenticated API call.
router.get("/khalti-callback", optionalAuth, paymentsController.khaltiCallback);
router.post("/khalti-callback", optionalAuth, paymentsController.khaltiCallback);

router.get(
  "/admin/all",
  verifyToken,
  requireAdmin,
  paymentsController.allTransactions,
);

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
