
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  processDemoPayment,
  getMyPayments,
} = require("../controllers/paymentController");

router.get("/my-payments", protect, getMyPayments);
router.post("/", protect, processDemoPayment);

module.exports = router;
