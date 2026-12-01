
const { pool } = require("../config/db");

// ==========================================
// HELPERS
// ==========================================

const createError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const validId = (id) => {
  const value = Number(id);
  return Number.isSafeInteger(value) && value > 0;
};

const mapBooking = (row) => ({
  _id: String(row.id),
  id: String(row.id),

  customer: {
    _id: String(row.customer_id),
    id: String(row.customer_id),
    name: row.customer_name,
    phone: row.customer_phone,
    address: row.customer_address
  },

  farmer: {
    _id: String(row.farmer_id),
    id: String(row.farmer_id),
    name: row.farmer_name,
    phone: row.farmer_phone,
    address: row.farmer_address
  },

  listing: row.listing_id ? {
    _id: String(row.listing_id),
    id: String(row.listing_id),
    cropName: row.listing_crop_name,
    location: row.listing_location,
    image: row.listing_image || ""
  } : null,

  cropName: row.crop_name,
  quantity: Number(row.quantity),
  pricePerKg: Number(row.price_per_kg),
  totalPrice: Number(row.total_price),

  status: row.status,
  paymentStatus: row.payment_status,
  paymentMethod: row.payment_method,
  transactionId: row.transaction_id,

  createdAt: row.created_at,
  updatedAt: row.updated_at
});

const bookingSelect = `
  SELECT
    b.*,

    c.name AS customer_name,
    c.phone AS customer_phone,
    c.address AS customer_address,

    f.name AS farmer_name,
    f.phone AS farmer_phone,
    f.address AS farmer_address,

    l.crop_name AS listing_crop_name,
    l.location AS listing_location,
    l.image AS listing_image

  FROM bookings b

  JOIN users c ON c.id = b.customer_id
  JOIN users f ON f.id = b.farmer_id
  LEFT JOIN listings l ON l.id = b.listing_id
`;

// ==========================================
// 1. CREATE BOOKING
// POST /api/bookings
// ==========================================

const createBooking = async (req, res) => {
  if (req.user.role !== "customer") {
    return res.status(403).json({
      success: false,
      message: "Only customers can book crops"
    });
  }

  const { listingId, quantity } = req.body || {};

  if (
    !validId(listingId) ||
    quantity === undefined ||
    !Number.isSafeInteger(Number(quantity)) ||
    Number(quantity) <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid listing ID and positive whole-number quantity"
    });
  }

  const bookingQuantity = Number(quantity);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Lock listing to prevent simultaneous overbooking.
    const [listings] = await connection.execute(
      `SELECT *
       FROM listings
       WHERE id = ?
       FOR UPDATE`,
      [Number(listingId)]
    );

    if (!listings.length) {
      throw createError("Crop listing not found", 404);
    }

    const listing = listings[0];

    if (Number(listing.farmer_id) === Number(req.user.id)) {
      throw createError("You cannot book your own crop", 403);
    }

    if (
      listing.status !== "available" ||
      Number(listing.available_quantity) < bookingQuantity
    ) {
      throw createError(
        "Crop unavailable or insufficient stock",
        400
      );
    }

    const totalPrice =
      Number(
        (bookingQuantity * Number(listing.price_per_kg)).toFixed(2)
      );

    // Reduce available stock.
    const remainingQuantity =
      Number(listing.available_quantity) - bookingQuantity;

    const newStatus =
      remainingQuantity > 0 ? "available" : "sold_out";

    await connection.execute(
      `UPDATE listings
       SET available_quantity = ?,
           status = ?
       WHERE id = ?`,
      [
        remainingQuantity,
        newStatus,
        Number(listingId)
      ]
    );

    // Create booking.
    const [result] = await connection.execute(
      `INSERT INTO bookings (
        customer_id,
        farmer_id,
        listing_id,
        crop_name,
        quantity,
        price_per_kg,
        total_price,
        status,
        payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'unpaid')`,
      [
        Number(req.user.id),
        Number(listing.farmer_id),
        Number(listingId),
        listing.crop_name,
        bookingQuantity,
        Number(listing.price_per_kg),
        totalPrice
      ]
    );

    await connection.commit();

    const [rows] = await pool.execute(
      bookingSelect + " WHERE b.id = ?",
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: "Crop booked successfully",
      booking: mapBooking(rows[0])
    });

  } catch (error) {
    await connection.rollback();

    console.error("Create Booking Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to create booking. Please try again."
    });

  } finally {
    connection.release();
  }
};

// ==========================================
// 2. GET CUSTOMER BOOKINGS
// GET /api/bookings/my-bookings
// ==========================================

const getMyBookings = async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customers can view their bookings"
      });
    }

    const [rows] = await pool.execute(
      bookingSelect + `
        WHERE b.customer_id = ?
        ORDER BY b.created_at DESC
      `,
      [Number(req.user.id)]
    );

    const bookings = rows.map(mapBooking);

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });

  } catch (error) {
    console.error("Get Customer Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your bookings"
    });
  }
};

// ==========================================
// 3. GET FARMER BOOKINGS
// GET /api/bookings/farmer-bookings
// ==========================================

const getFarmerBookings = async (req, res) => {
  try {
    if (req.user.role !== "farmer") {
      return res.status(403).json({
        success: false,
        message: "Only farmers can view received bookings"
      });
    }

    const [rows] = await pool.execute(
      bookingSelect + `
        WHERE b.farmer_id = ?
        ORDER BY b.created_at DESC
      `,
      [Number(req.user.id)]
    );

    const bookings = rows.map(mapBooking);

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });

  } catch (error) {
    console.error("Get Farmer Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve received bookings"
    });
  }
};

// ==========================================
// 4. UPDATE BOOKING STATUS
// PATCH /api/bookings/:id/status
// ==========================================

const updateBookingStatus = async (req, res) => {
  if (req.user.role !== "farmer") {
    return res.status(403).json({
      success: false,
      message: "Only farmers can update booking status"
    });
  }

  const { id } = req.params;
  const { status } = req.body || {};

  if (!validId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid booking ID"
    });
  }

  const validStatuses = [
    "confirmed",
    "cancelled",
    "completed"
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid booking status"
    });
  }

  const allowedTransitions = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["completed", "cancelled"],
    completed: [],
    cancelled: []
  };

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [bookings] = await connection.execute(
      `SELECT *
       FROM bookings
       WHERE id = ? AND farmer_id = ?
       FOR UPDATE`,
      [Number(id), Number(req.user.id)]
    );

    if (!bookings.length) {
      throw createError(
        "Booking not found or you are not authorized",
        404
      );
    }

    const booking = bookings[0];
    const currentStatus = booking.status;

    if (currentStatus === status) {
      throw createError(`Booking is already ${status}`, 400);
    }

    if (!allowedTransitions[currentStatus]?.includes(status)) {
      throw createError(
        `Cannot change booking from ${currentStatus} to ${status}`,
        400
      );
    }

    // If a paid booking is cancelled, refund the demo payment.
    let newPaymentStatus = booking.payment_status;

    if (
      status === "cancelled" &&
      booking.payment_status === "paid"
    ) {
      if (!booking.transaction_id) {
        throw createError(
          "Payment transaction information is missing",
          409
        );
      }

      const [payments] = await connection.execute(
        `SELECT id
         FROM payments
         WHERE booking_id = ?
           AND transaction_id = ?
           AND status = 'success'
         FOR UPDATE`,
        [
          Number(id),
          booking.transaction_id
        ]
      );

      if (!payments.length) {
        throw createError(
          "Successful payment record not found. Cancellation was not completed.",
          409
        );
      }

      await connection.execute(
        `UPDATE payments
         SET status = 'refunded'
         WHERE id = ?`,
        [payments[0].id]
      );

      newPaymentStatus = "refunded";
    }

    // Restore stock on cancellation.
    if (status === "cancelled") {
      const [listings] = await connection.execute(
        `SELECT *
         FROM listings
         WHERE id = ?
         FOR UPDATE`,
        [Number(booking.listing_id)]
      );

      if (!listings.length) {
        throw createError(
          "Associated crop listing was not found",
          404
        );
      }

      const listing = listings[0];

      const restoredQuantity =
        Number(listing.available_quantity) +
        Number(booking.quantity);

      if (restoredQuantity > Number(listing.estimated_quantity)) {
        throw createError(
          "Stock restoration would exceed estimated harvest quantity",
          409
        );
      }

      await connection.execute(
        `UPDATE listings
         SET available_quantity = ?,
             status = 'available'
         WHERE id = ?`,
        [
          restoredQuantity,
          Number(booking.listing_id)
        ]
      );
    }

    // Update booking status.
    await connection.execute(
      `UPDATE bookings
       SET status = ?,
           payment_status = ?
       WHERE id = ? AND farmer_id = ?`,
      [
        status,
        newPaymentStatus,
        Number(id),
        Number(req.user.id)
      ]
    );

    await connection.commit();

    const [updatedRows] = await pool.execute(
      bookingSelect + " WHERE b.id = ?",
      [Number(id)]
    );

    return res.status(200).json({
      success: true,
      message:
        status === "cancelled"
          ? "Booking cancelled successfully. Stock restored and demo payment refunded if applicable."
          : `Booking ${status} successfully`,
      booking: mapBooking(updatedRows[0])
    });

  } catch (error) {
    await connection.rollback();

    console.error("Update Booking Status Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to update booking status. Please try again."
    });

  } finally {
    connection.release();
  }
};

// ==========================================
// EXPORT
// ==========================================

module.exports = {
  createBooking,
  getMyBookings,
  getFarmerBookings,
  updateBookingStatus
};
