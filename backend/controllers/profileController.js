
const { pool } = require("../config/db");

const validPhone = (phone) => {
  if (typeof phone !== "string") return false;

  const digits = phone.replace(/\D/g, "");

  return (
    /^[+]?[0-9\s()-]+$/.test(phone.trim()) &&
    digits.length >= 7 &&
    digits.length <= 15
  );
};

// GET MY PROFILE
const getMyProfile = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT
        id,
        name,
        email,
        phone,
        role,
        address,
        profile_picture,
        latitude,
        longitude,
        location_public
      FROM users
      WHERE id = ?
      LIMIT 1`,
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const user = rows[0];

    return res.status(200).json({
      success: true,
      user: {
        id: String(user.id),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        address: user.address,
        profile_picture: user.profile_picture,
        latitude: user.latitude === null
          ? null : Number(user.latitude),
        longitude: user.longitude === null
          ? null : Number(user.longitude),
        location_public: Boolean(user.location_public)
      }
    });

  } catch (error) {
    console.error("Get Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve profile."
    });
  }
};

// UPDATE MY PROFILE
const updateMyProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof phone !== "string" ||
      typeof address !== "string" ||
      !name.trim() ||
      !phone.trim() ||
      !address.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, phone and address are required."
      });
    }

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();

    if (cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 80 characters."
      });
    }

    if (!validPhone(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid phone number."
      });
    }

    if (
      cleanAddress.length < 3 ||
      cleanAddress.length > 200
    ) {
      return res.status(400).json({
        success: false,
        message: "Address must be between 3 and 200 characters."
      });
    }

    const [result] = await pool.execute(
      `UPDATE users
       SET name = ?, phone = ?, address = ?
       WHERE id = ?`,
      [
        cleanName,
        cleanPhone,
        cleanAddress,
        req.user.id
      ]
    );

    if (!result.affectedRows) {
      const [existing] = await pool.execute(
        "SELECT id FROM users WHERE id = ?",
        [req.user.id]
      );

      if (!existing.length) {
        return res.status(404).json({
          success: false,
          message: "User not found."
        });
      }
    }

    const [rows] = await pool.execute(
      `SELECT
        id, name, email, phone, role, address,
        profile_picture, latitude, longitude,
        location_public
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [req.user.id]
    );

    const user = rows[0];

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: String(user.id),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        address: user.address,
        profile_picture: user.profile_picture,
        latitude: user.latitude === null
          ? null : Number(user.latitude),
        longitude: user.longitude === null
          ? null : Number(user.longitude),
        location_public: Boolean(user.location_public)
      }
    });

  } catch (error) {
    console.error("Update Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile."
    });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile
};
