const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/payment.controller");
const { authenticate } = require('../middleware/auth.middleware');

router.post(
  "/create-checkout-session",
  authenticate,
  paymentController.createCheckoutSession
);

router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  paymentController.handleStripeWebhook
);

module.exports = router;
