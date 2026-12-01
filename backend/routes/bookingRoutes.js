
const express = require("express");
const router = express.Router();

// Correct middleware import
const { protect } = require("../middleware/authMiddleware");

const {
  createBooking,
  getMyBookings,
  getFarmerBookings,
  updateBookingStatus
} = require("../controllers/bookingController");

// Customer: Create a booking
router.post("/", protect, createBooking);

// Customer: View own bookings
router.get("/my-bookings", protect, getMyBookings);

// Farmer: View received bookings
router.get("/farmer-bookings", protect, getFarmerBookings);

// Farmer: Update booking status
router.patch("/:id/status", protect, updateBookingStatus);

module.exports = router;
