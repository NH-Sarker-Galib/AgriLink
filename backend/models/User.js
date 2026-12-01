
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // User's full name
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [80, "Name cannot exceed 80 characters"]
    },

    // Unique email address
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, "Email is too long"],
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address"
      ]
    },

    // Password is stored as a bcrypt hash
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      maxlength: [128, "Password cannot exceed 128 characters"]
    },

    // User contact number
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      validate: {
        validator: function (value) {
          if (typeof value !== "string") return false;

          const digits = value.replace(/\D/g, "");

          return (
            /^[+]?[0-9\s()-]+$/.test(value) &&
            digits.length >= 7 &&
            digits.length <= 15
          );
        },
        message: "Please provide a valid phone number"
      }
    },

    // Account role
    role: {
      type: String,
      enum: {
        values: ["farmer", "customer"],
        message: "Role must be farmer or customer"
      },
      required: [true, "User role is required"]
    },

    // User's address
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
      minlength: [3, "Address must be at least 3 characters"],
      maxlength: [200, "Address cannot exceed 200 characters"]
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("User", userSchema);
