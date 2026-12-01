
const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
  {
    // Farmer who created this listing
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Farmer information is required"]
    },

    // Crop name
    cropName: {
      type: String,
      required: [true, "Crop name is required"],
      trim: true,
      minlength: [2, "Crop name must be at least 2 characters"],
      maxlength: [80, "Crop name cannot exceed 80 characters"]
    },

    // Crop description
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Description cannot exceed 1000 characters"]
    },

    // Total estimated harvest quantity
    estimatedQuantity: {
      type: Number,
      required: [true, "Estimated quantity is required"],
      min: [1, "Estimated quantity must be at least 1 kg"],
      validate: {
        validator: Number.isSafeInteger,
        message: "Estimated quantity must be a whole number"
      }
    },

    // Remaining quantity available for booking
    availableQuantity: {
      type: Number,
      required: [true, "Available quantity is required"],
      min: [0, "Available quantity cannot be negative"],
      validate: [
        {
          validator: Number.isSafeInteger,
          message: "Available quantity must be a whole number"
        },
        {
          validator: function (value) {
            return value <= this.estimatedQuantity;
          },
          message: "Available quantity cannot exceed estimated quantity"
        }
      ]
    },

    // Crop price per kilogram
    pricePerKg: {
      type: Number,
      required: [true, "Price per kg is required"],
      min: [0.01, "Price must be greater than zero"],
      validate: {
        validator: Number.isFinite,
        message: "Price must be a valid number"
      }
    },

    // Expected crop harvest date
    harvestDate: {
      type: Date,
      required: [true, "Harvest date is required"],
      validate: {
        validator: function (value) {
          return value instanceof Date && !Number.isNaN(value.getTime());
        },
        message: "Please provide a valid harvest date"
      }
    },

    // Farmer's location
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      minlength: [2, "Location must be at least 2 characters"],
      maxlength: [150, "Location cannot exceed 150 characters"]
    },

    // Crop image URL
    image: {
      type: String,
      trim: true,
      default: "",
      maxlength: [2048, "Image URL is too long"]
    },

    // Listing availability status
    status: {
      type: String,
      enum: {
        values: ["available", "sold_out"],
        message: "Invalid listing status"
      },
      default: "available"
    }
  },
  {
    timestamps: true
  }
);


// ==========================================
// AUTOMATIC STOCK STATUS SYNCHRONIZATION
// ==========================================
listingSchema.pre("save", function () {
  if (this.availableQuantity === 0) {
    this.status = "sold_out";
  } else {
    this.status = "available";
  }
});

module.exports = mongoose.model("Listing", listingSchema);
