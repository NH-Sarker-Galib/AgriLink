
const { pool } = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const removeUploadedFile = (file) => {
  if (!file?.path) return;

  fs.unlink(file.path, (error) => {
    if (error && error.code !== "ENOENT") {
      console.error("Unable to remove uploaded image:", error.message);
    }
  });
};

const removeOldProfilePicture = (imagePath) => {
  if (!imagePath || !imagePath.startsWith("/uploads/profiles/")) return;

  const filename = path.basename(imagePath);
  const fullPath = path.join(__dirname, "..", "uploads", "profiles", filename);

  fs.unlink(fullPath, (error) => {
    if (error && error.code !== "ENOENT") {
      console.error("Unable to remove old profile image:", error.message);
    }
  });
};

// REGISTER USER
const registerUser = async (req, res) => {
  try {
    const body = req.body || {};
    const { name, email, password, phone, role, address } = body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof phone !== "string" ||
      typeof address !== "string" ||
      typeof role !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password ||
      !phone.trim() ||
      !address.trim()
    ) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "All fields are required and must have valid values"
      });
    }

    if (name.trim().length < 2 || name.trim().length > 80) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 80 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (normalizedEmail.length > 254 || !emailRegex.test(normalizedEmail)) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address"
      });
    }

    if (password.length < 6 || password.length > 128) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Password must be between 6 and 128 characters"
      });
    }

    const normalizedPhone = phone.trim();
    const phoneDigits = normalizedPhone.replace(/\D/g, "");

    if (
      !/^[+]?[0-9\s()-]+$/.test(normalizedPhone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Please provide a valid phone number"
      });
    }

    if (address.trim().length < 3 || address.trim().length > 200) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Invalid address"
      });
    }

    if (!["farmer", "customer"].includes(role)) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Invalid user role"
      });
    }

    if (!process.env.JWT_SECRET) {
      removeUploadedFile(req.file);
      return res.status(500).json({
        success: false,
        message: "Authentication service is not configured."
      });
    }

    const [existingUsers] = await pool.execute(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [normalizedEmail]
    );

    if (existingUsers.length) {
      removeUploadedFile(req.file);
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const profilePicture = req.file
      ? `/uploads/profiles/${req.file.filename}`
      : null;

    const [result] = await pool.execute(
      `INSERT INTO users
       (name, email, password, phone, role, address, profile_picture)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        normalizedEmail,
        hashedPassword,
        normalizedPhone,
        role,
        address.trim(),
        profilePicture
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: String(result.insertId),
        name: name.trim(),
        email: normalizedEmail,
        role,
        profile_picture: profilePicture
      }
    });

  } catch (error) {
    removeUploadedFile(req.file);

    console.error("Registration Error:", error.message);

    return res.status(error.code === "ER_DUP_ENTRY" ? 409 : 500).json({
      success: false,
      message: error.code === "ER_DUP_ENTRY"
        ? "Email already registered"
        : "Registration failed. Please try again."
    });
  }
};

// LOGIN USER
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Authentication service is not configured."
      });
    }

    const [users] = await pool.execute(
      `SELECT id, name, email, password, role, profile_picture
       FROM users WHERE email = ? LIMIT 1`,
      [email.trim().toLowerCase()]
    );

    if (!users.length) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: String(user.id),
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: String(user.id),
        name: user.name,
        email: user.email,
        role: user.role,
        profile_picture: user.profile_picture || null
      }
    });

  } catch (error) {
    console.error("Login Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again."
    });
  }
};

// UPDATE PROFILE PICTURE
// PUT /api/auth/profile-picture
const updateProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile picture."
      });
    }

    const [users] = await pool.execute(
      "SELECT profile_picture FROM users WHERE id = ? LIMIT 1",
      [req.user.id]
    );

    if (!users.length) {
      removeUploadedFile(req.file);

      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const oldPicture = users[0].profile_picture;
    const newPicture = `/uploads/profiles/${req.file.filename}`;

    await pool.execute(
      "UPDATE users SET profile_picture = ? WHERE id = ?",
      [newPicture, req.user.id]
    );

    removeOldProfilePicture(oldPicture);

    return res.status(200).json({
      success: true,
      message: "Profile picture updated successfully.",
      user: {
        id: String(req.user.id),
        profile_picture: newPicture
      }
    });

  } catch (error) {
    removeUploadedFile(req.file);

    console.error("Profile Picture Update Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile picture."
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  updateProfilePicture
};
