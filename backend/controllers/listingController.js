
const { pool } = require("../config/db");
const fs = require("fs");
const path = require("path");

const createError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validId = (id) => {
  const value = Number(id);
  return Number.isSafeInteger(value) && value > 0;
};

const removeProductImage = (imagePath) => {
  if (!imagePath || !imagePath.startsWith("/uploads/products/")) return;

  const filename = path.basename(imagePath);
  const fullPath = path.join(__dirname, "..", "uploads", "products", filename);

  fs.unlink(fullPath, (error) => {
    if (error && error.code !== "ENOENT") {
      console.error("Unable to remove product image:", error.message);
    }
  });
};

const removeUploadedFile = (file) => {
  if (!file?.path) return;

  fs.unlink(file.path, (error) => {
    if (error && error.code !== "ENOENT") {
      console.error("Unable to remove unused upload:", error.message);
    }
  });
};

const mapListing = (row) => ({
  _id: String(row.id),
  id: String(row.id),
  farmer: {
    _id: String(row.farmer_id),
    id: String(row.farmer_id),
    name: row.farmer_name,
    address: row.farmer_address,
    phone: row.farmer_phone
  },
  cropName: row.crop_name,
  description: row.description || "",
  estimatedQuantity: Number(row.estimated_quantity),
  availableQuantity: Number(row.available_quantity),
  pricePerKg: Number(row.price_per_kg),
  harvestDate: row.harvest_date,
  location: row.location,
  image: row.image || "",
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

const listingSelect = `
  SELECT
    l.id,
    l.farmer_id,
    l.crop_name,
    l.description,
    l.estimated_quantity,
    l.available_quantity,
    l.price_per_kg,
    l.harvest_date,
    l.location,
    l.image,
    l.status,
    l.created_at,
    l.updated_at,
    u.name AS farmer_name,
    u.address AS farmer_address,
    u.phone AS farmer_phone
  FROM listings l
  JOIN users u ON u.id = l.farmer_id
`;

// CREATE LISTING
const createListing = async (req, res) => {
  try {
    if (req.user.role !== "farmer") {
      removeUploadedFile(req.file);
      return res.status(403).json({
        success: false,
        message: "Only farmers can create crop listings"
      });
    }

    const {
      cropName,
      description = "",
      estimatedQuantity,
      pricePerKg,
      harvestDate,
      location,
      image = ""
    } = req.body || {};

    if (
      typeof cropName !== "string" ||
      !cropName.trim() ||
      estimatedQuantity === undefined ||
      pricePerKg === undefined ||
      !harvestDate ||
      typeof location !== "string" ||
      !location.trim()
    ) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields"
      });
    }

    if (
      typeof description !== "string" ||
      typeof image !== "string"
    ) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Invalid description or image"
      });
    }

    const quantity = Number(estimatedQuantity);
    const price = Number(pricePerKg);

    if (
      !Number.isSafeInteger(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Invalid quantity or price"
      });
    }

    if (
      cropName.trim().length > 80 ||
      description.length > 1000 ||
      location.trim().length > 150 ||
      image.length > 2048
    ) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length"
      });
    }

    if (req.file && image.trim()) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Choose either an uploaded image or an image URL, not both."
      });
    }

    const parsedDate = new Date(harvestDate);

    if (Number.isNaN(parsedDate.getTime())) {
      removeUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: "Invalid harvest date"
      });
    }

    const imagePath = req.file
      ? `/uploads/products/${req.file.filename}`
      : image.trim();

    const formattedDate = parsedDate.toISOString().slice(0, 10);

    const [result] = await pool.execute(
      `INSERT INTO listings (
        farmer_id,
        crop_name,
        description,
        estimated_quantity,
        available_quantity,
        price_per_kg,
        harvest_date,
        location,
        image,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        cropName.trim(),
        description.trim(),
        quantity,
        quantity,
        price,
        formattedDate,
        location.trim(),
        imagePath,
        "available"
      ]
    );

    const [rows] = await pool.execute(
      listingSelect + " WHERE l.id = ?",
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: "Crop listing created successfully",
      listing: mapListing(rows[0])
    });

  } catch (error) {
    removeUploadedFile(req.file);
    console.error("Create Listing Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create crop listing"
    });
  }
};

// GET ALL LISTINGS
// Default: only available listings.
// includeSoldOut=true: return available and sold-out listings.
const getAllListings = async (req, res) => {
  try {
    const includeSoldOut =
      String(req.query.includeSoldOut || "").toLowerCase() === "true";

    const whereClause = includeSoldOut
      ? ""
      : `WHERE l.status = 'available'
         AND l.available_quantity > 0`;

    const [rows] = await pool.execute(
      listingSelect + `
        ${whereClause}
        ORDER BY
          CASE
            WHEN l.status = 'available'
              AND l.available_quantity > 0
            THEN 0
            ELSE 1
          END ASC,
          l.created_at DESC,
          l.id DESC
      `
    );

    const listings = rows.map(mapListing);

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings
    });

  } catch (error) {
    console.error("Get Listings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve crop listings"
    });
  }
};

// GET FARMER LISTINGS
const getMyListings = async (req, res) => {
  try {
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        success: false,
        message: "Only farmers can view their listings"
      });
    }

    const [rows] = await pool.execute(
      listingSelect + `
        WHERE l.farmer_id = ?
        ORDER BY l.created_at DESC
      `,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      count: rows.length,
      listings: rows.map(mapListing)
    });

  } catch (error) {
    console.error("Get My Listings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your listings"
    });
  }
};

// UPDATE LISTING
const updateListing = async (req, res) => {
  if (req.user.role !== "farmer") {
    removeUploadedFile(req.file);

    return res.status(403).json({
      success: false,
      message: "Only farmers can update crop listings"
    });
  }

  const { id } = req.params;
  const body = req.body || {};

  if (!validId(id)) {
    removeUploadedFile(req.file);

    return res.status(400).json({
      success: false,
      message: "Invalid listing ID"
    });
  }

  const allowedFields = [
    "cropName",
    "description",
    "estimatedQuantity",
    "availableQuantity",
    "pricePerKg",
    "harvestDate",
    "location",
    "image"
  ];

  if (
    Object.keys(body).some(field => !allowedFields.includes(field)) ||
    (Object.keys(body).length === 0 && !req.file)
  ) {
    removeUploadedFile(req.file);

    return res.status(400).json({
      success: false,
      message: "Invalid or empty listing update"
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [listings] = await connection.execute(
      `SELECT * FROM listings
       WHERE id = ? AND farmer_id = ?
       FOR UPDATE`,
      [Number(id), req.user.id]
    );

    if (!listings.length) {
      throw createError(
        "Listing not found or you are not authorized",
        404
      );
    }

    const listing = listings[0];

    const updated = {
      cropName: listing.crop_name,
      description: listing.description || "",
      estimatedQuantity: Number(listing.estimated_quantity),
      availableQuantity: Number(listing.available_quantity),
      pricePerKg: Number(listing.price_per_kg),
      harvestDate: listing.harvest_date,
      location: listing.location,
      image: listing.image || ""
    };

    if (body.cropName !== undefined) {
      if (
        typeof body.cropName !== "string" ||
        !body.cropName.trim() ||
        body.cropName.trim().length > 80
      ) {
        throw createError("Invalid crop name", 400);
      }

      updated.cropName = body.cropName.trim();
    }

    if (body.description !== undefined) {
      if (
        typeof body.description !== "string" ||
        body.description.length > 1000
      ) {
        throw createError("Invalid description", 400);
      }

      updated.description = body.description.trim();
    }

    if (body.location !== undefined) {
      if (
        typeof body.location !== "string" ||
        !body.location.trim() ||
        body.location.trim().length > 150
      ) {
        throw createError("Invalid location", 400);
      }

      updated.location = body.location.trim();
    }

    if (body.image !== undefined) {
      if (
        typeof body.image !== "string" ||
        body.image.length > 2048
      ) {
        throw createError("Invalid image URL", 400);
      }

      updated.image = body.image.trim();
    }

    if (req.file && body.image?.trim()) {
      throw createError(
        "Choose either an uploaded image or an image URL, not both.",
        400
      );
    }

    if (body.estimatedQuantity !== undefined) {
      const value = Number(body.estimatedQuantity);

      if (!Number.isSafeInteger(value) || value <= 0) {
        throw createError(
          "Estimated quantity must be a positive whole number",
          400
        );
      }

      updated.estimatedQuantity = value;
    }

    if (body.availableQuantity !== undefined) {
      const value = Number(body.availableQuantity);

      if (!Number.isSafeInteger(value) || value < 0) {
        throw createError(
          "Available quantity must be a non-negative whole number",
          400
        );
      }

      updated.availableQuantity = value;
    }

    if (body.pricePerKg !== undefined) {
      const value = Number(body.pricePerKg);

      if (!Number.isFinite(value) || value <= 0) {
        throw createError("Invalid crop price", 400);
      }

      updated.pricePerKg = value;
    }

    if (body.harvestDate !== undefined) {
      const date = new Date(body.harvestDate);

      if (Number.isNaN(date.getTime())) {
        throw createError("Invalid harvest date", 400);
      }

      updated.harvestDate = date.toISOString().slice(0, 10);
    }

    const [bookingRows] = await connection.execute(
      `SELECT COALESCE(SUM(quantity), 0) AS reserved
       FROM bookings
       WHERE listing_id = ?
       AND status IN ('pending', 'confirmed', 'completed')`,
      [Number(id)]
    );

    const reserved = Number(bookingRows[0].reserved);

    if (
      updated.availableQuantity + reserved >
      updated.estimatedQuantity
    ) {
      throw createError(
        `Estimated quantity cannot be less than available stock plus booked quantity (${updated.availableQuantity + reserved} kg)`,
        400
      );
    }

    const newImage = req.file
      ? `/uploads/products/${req.file.filename}`
      : updated.image;

    const status =
      updated.availableQuantity > 0 ? "available" : "sold_out";

    await connection.execute(
      `UPDATE listings SET
        crop_name = ?,
        description = ?,
        estimated_quantity = ?,
        available_quantity = ?,
        price_per_kg = ?,
        harvest_date = ?,
        location = ?,
        image = ?,
        status = ?
       WHERE id = ? AND farmer_id = ?`,
      [
        updated.cropName,
        updated.description,
        updated.estimatedQuantity,
        updated.availableQuantity,
        updated.pricePerKg,
        updated.harvestDate,
        updated.location,
        newImage,
        status,
        Number(id),
        req.user.id
      ]
    );

    await connection.commit();

    if (req.file && listing.image !== newImage) {
      removeProductImage(listing.image);
    }

    const [rows] = await pool.execute(
      listingSelect + " WHERE l.id = ?",
      [Number(id)]
    );

    return res.status(200).json({
      success: true,
      message: "Crop listing updated successfully",
      listing: mapListing(rows[0])
    });

  } catch (error) {
    if (connection) await connection.rollback();

    removeUploadedFile(req.file);

    console.error("Update Listing Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to update crop listing"
    });

  } finally {
    if (connection) connection.release();
  }
};

// DELETE LISTING
const deleteListing = async (req, res) => {
  if (req.user.role !== "farmer") {
    return res.status(403).json({
      success: false,
      message: "Only farmers can delete crop listings"
    });
  }

  const { id } = req.params;

  if (!validId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid listing ID"
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [listings] = await connection.execute(
      `SELECT id, image FROM listings
       WHERE id = ? AND farmer_id = ?
       FOR UPDATE`,
      [Number(id), req.user.id]
    );

    if (!listings.length) {
      throw createError(
        "Listing not found or you are not authorized",
        404
      );
    }

    const [bookings] = await connection.execute(
      "SELECT id FROM bookings WHERE listing_id = ? LIMIT 1",
      [Number(id)]
    );

    if (bookings.length > 0) {
      throw createError(
        "This listing cannot be deleted because booking history exists",
        400
      );
    }

    await connection.execute(
      "DELETE FROM listings WHERE id = ? AND farmer_id = ?",
      [Number(id), req.user.id]
    );

    await connection.commit();

    removeProductImage(listings[0].image);

    return res.status(200).json({
      success: true,
      message: "Crop listing deleted successfully"
    });

  } catch (error) {
    if (connection) await connection.rollback();

    console.error("Delete Listing Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to delete crop listing"
    });

  } finally {
    if (connection) connection.release();
  }
};

module.exports = {
  createListing,
  getAllListings,
  getMyListings,
  updateListing,
  deleteListing
};
