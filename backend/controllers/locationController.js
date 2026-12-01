
const { pool } = require("../config/db");

const HUB = {
  id: "agrilink-hub-mugda-tower",
  name: "AgriLink Hub - Mugda Tower",
  role: "hub",
  address:
    "Mugda Tower, Green Model Town, Mugda, Motijheel, Dhaka, Bangladesh",
  latitude: 23.7283,
  longitude: 90.4518,
  description: "AgriLink Collection / Service Hub"
};

const validCoordinates = (latitude, longitude) =>
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  latitude >= -90 &&
  latitude <= 90 &&
  longitude >= -180 &&
  longitude <= 180;

const distanceInKm = (lat1, lon1, lat2, lon2) => {
  const radians = (value) => (value * Math.PI) / 180;

  const dLat = radians(lat2 - lat1);
  const dLon = radians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(lat1)) *
      Math.cos(radians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const safeA = Math.min(1, Math.max(0, a));

  return (
    6371 *
    2 *
    Math.atan2(
      Math.sqrt(safeA),
      Math.sqrt(1 - safeA)
    )
  );
};

// GET ALL PUBLIC SERVICE POINTS + AGRILINK HUB
const getServicePoints = async (req, res) => {
  try {
    const hasLatitude = req.query.latitude !== undefined;
    const hasLongitude = req.query.longitude !== undefined;

    if (hasLatitude !== hasLongitude) {
      return res.status(400).json({
        success: false,
        message: "Both latitude and longitude are required."
      });
    }

    let reference = null;

    if (hasLatitude && hasLongitude) {
      const latitude = Number(req.query.latitude);
      const longitude = Number(req.query.longitude);

      if (!validCoordinates(latitude, longitude)) {
        return res.status(400).json({
          success: false,
          message: "Invalid reference coordinates."
        });
      }

      reference = { latitude, longitude };
    }

    const [rows] = await pool.execute(`
      SELECT
        id,
        name,
        role,
        address,
        latitude,
        longitude
      FROM users
      WHERE location_public = 1
        AND latitude IS NOT NULL
        AND longitude IS NOT NULL
      ORDER BY role, name
    `);

    const points = rows
      .map((row) => {
        const latitude = Number(row.latitude);
        const longitude = Number(row.longitude);

        if (!validCoordinates(latitude, longitude)) {
          return null;
        }

        const point = {
          id: String(row.id),
          name: row.name,
          role: row.role,
          address: row.address,
          latitude,
          longitude
        };

        if (reference) {
          point.distanceKm = Number(
            distanceInKm(
              reference.latitude,
              reference.longitude,
              latitude,
              longitude
            ).toFixed(2)
          );
        }

        return point;
      })
      .filter(Boolean);

    // Add fixed AgriLink Hub
    const hub = { ...HUB };

    if (reference) {
      hub.distanceKm = Number(
        distanceInKm(
          reference.latitude,
          reference.longitude,
          hub.latitude,
          hub.longitude
        ).toFixed(2)
      );
    }

    points.push(hub);

    if (reference) {
      points.sort(
        (a, b) => a.distanceKm - b.distanceKm
      );
    }

    return res.status(200).json({
      success: true,
      count: points.length,
      sortedByDistance: Boolean(reference),
      points
    });

  } catch (error) {
    console.error("Service Points Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load service points."
    });
  }
};

// GET MY LOCATION
const getMyLocation = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `
      SELECT
        id,
        name,
        role,
        address,
        latitude,
        longitude,
        location_public
      FROM users
      WHERE id = ?
      LIMIT 1
      `,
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
      location: {
        latitude:
          user.latitude === null
            ? null
            : Number(user.latitude),
        longitude:
          user.longitude === null
            ? null
            : Number(user.longitude),
        address: user.address,
        locationPublic: Boolean(user.location_public)
      }
    });

  } catch (error) {
    console.error("Get My Location Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load your location."
    });
  }
};

// UPDATE MY LOCATION
const updateMyLocation = async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      locationPublic
    } = req.body || {};

    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      !validCoordinates(latitude, longitude)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid GPS coordinates."
      });
    }

    if (typeof locationPublic !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please select a valid location sharing preference."
      });
    }

    const [result] = await pool.execute(
      `
      UPDATE users
      SET
        latitude = ?,
        longitude = ?,
        location_public = ?
      WHERE id = ?
      `,
      [
        latitude,
        longitude,
        locationPublic ? 1 : 0,
        req.user.id
      ]
    );

    if (!result.affectedRows) {
      const [existing] = await pool.execute(
        "SELECT id FROM users WHERE id = ? LIMIT 1",
        [req.user.id]
      );

      if (!existing.length) {
        return res.status(404).json({
          success: false,
          message: "User not found."
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Location settings updated successfully."
    });

  } catch (error) {
    console.error("Update My Location Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update your location."
    });
  }
};

// DISABLE LOCATION SHARING
const disableLocationSharing = async (req, res) => {
  try {
    const [result] = await pool.execute(
      `
      UPDATE users
      SET location_public = 0
      WHERE id = ?
      `,
      [req.user.id]
    );

    if (!result.affectedRows) {
      const [existing] = await pool.execute(
        "SELECT id FROM users WHERE id = ? LIMIT 1",
        [req.user.id]
      );

      if (!existing.length) {
        return res.status(404).json({
          success: false,
          message: "User not found."
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Location sharing disabled."
    });

  } catch (error) {
    console.error(
      "Disable Location Sharing Error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to disable location sharing."
    });
  }
};

module.exports = {
  getServicePoints,
  getMyLocation,
  updateMyLocation,
  disableLocationSharing
};
