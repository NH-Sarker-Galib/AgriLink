
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  getServicePoints,
  getMyLocation,
  updateMyLocation,
  disableLocationSharing,
} = require("../controllers/locationController");

router.get("/points", getServicePoints);
router.get("/me", protect, getMyLocation);
router.put("/me", protect, updateMyLocation);
router.delete("/me/sharing", protect, disableLocationSharing);

module.exports = router;
