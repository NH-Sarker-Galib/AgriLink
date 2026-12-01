
const { pool } = require("../config/db");

// Generate a unique demo transaction ID
const generateTransactionId = () => {
  return `AGRI-${Date.now()}-${Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase()}`;
};

// ==========================================
// PROCESS DEMO PAYMENT
// POST /api/payments
// ==========================================

const processDemoPayment = async (req, res) => {
  if (req.user.role !== "customer") {
    return res.status(403).json({
      success: false,
      message: "Only customers can make payments.",
    });
  }

  const { bookingId, method, simulationResult } = req.body;

  const parsedBookingId = Number(bookingId);

  if (
    !Number.isInteger(parsedBookingId) ||
    parsedBookingId <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid booking ID.",
    });
  }

  const allowedMethods = [
    "bkash_demo",
    "nagad_demo",
    "card_demo",
  ];

  const allowedResults = ["success", "failed", "cancelled"];

  if (!allowedMethods.includes(method)) {
    return res.status(400).json({
      success: false,
      message: "Invalid demo payment method.",
    });
  }

  if (!allowedResults.includes(simulationResult)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment simulation result.",
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Lock the booking to prevent simultaneous duplicate payments
    const [bookings] = await connection.execute(
      `SELECT *
       FROM bookings
       WHERE id = ? AND customer_id = ?
       FOR UPDATE`,
      [parsedBookingId, req.user.id]
    );

    if (bookings.length === 0) {
      const error = new Error(
        "Booking not found or you are not authorized."
      );
      error.statusCode = 404;
      throw error;
    }

    const booking = bookings[0];

    if (
      booking.status === "cancelled" ||
      booking.status === "completed"
    ) {
      const error = new Error(
        "Payment is not available for this booking."
      );
      error.statusCode = 400;
      throw error;
    }

    if (booking.payment_status === "paid") {
      const error = new Error(
        "This booking has already been paid."
      );
      error.statusCode = 409;
      throw error;
    }

    const transactionId = generateTransactionId();

    // Update booking payment information
    if (simulationResult === "success") {
      await connection.execute(
        `UPDATE bookings
         SET payment_status = 'paid',
             payment_method = ?,
             transaction_id = ?
         WHERE id = ? AND customer_id = ?`,
        [
          method,
          transactionId,
          parsedBookingId,
          req.user.id,
        ]
      );
    } else if (simulationResult === "failed") {
      await connection.execute(
        `UPDATE bookings
         SET payment_status = 'failed'
         WHERE id = ? AND customer_id = ?`,
        [parsedBookingId, req.user.id]
      );
    }

    // Record every payment attempt
    const [paymentResult] = await connection.execute(
      `INSERT INTO payments
       (booking_id, customer_id, amount, method, transaction_id, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        booking.id,
        booking.customer_id,
        booking.total_price,
        method,
        transactionId,
        simulationResult,
      ]
    );

    await connection.commit();

    const [createdPayments] = await pool.execute(
      `SELECT *
       FROM payments
       WHERE id = ?`,
      [paymentResult.insertId]
    );

    const payment = createdPayments[0];

    return res.status(201).json({
      success: true,
      message:
        simulationResult === "success"
          ? "Demo payment completed successfully."
          : simulationResult === "failed"
            ? "Demo payment failed. You can try again."
            : "Demo payment was cancelled.",
      payment: {
        _id: payment.id,
        id: payment.id,
        booking: payment.booking_id,
        customer: payment.customer_id,
        amount: Number(payment.amount),
        method: payment.method,
        transactionId: payment.transaction_id,
        status: payment.status,
        createdAt: payment.created_at,
      },
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Demo Payment Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode
          ? error.message
          : "Unable to process demo payment.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// ==========================================
// GET CUSTOMER PAYMENT HISTORY
// GET /api/payments/my-payments
// ==========================================

const getMyPayments = async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customers can view payment history.",
      });
    }

    const [payments] = await pool.execute(
      `SELECT
         p.id,
         p.booking_id,
         p.customer_id,
         p.amount,
         p.method,
         p.transaction_id,
         p.status,
         p.created_at,
         p.updated_at,
         b.crop_name,
         b.quantity,
         b.status AS booking_status
       FROM payments p
       LEFT JOIN bookings b ON p.booking_id = b.id
       WHERE p.customer_id = ?
       ORDER BY p.created_at DESC`,
      [req.user.id]
    );

    const formattedPayments = payments.map((payment) => ({
      _id: payment.id,
      id: payment.id,
      booking: payment.booking_id
        ? {
            _id: payment.booking_id,
            cropName: payment.crop_name,
            quantity: Number(payment.quantity),
            status: payment.booking_status,
          }
        : null,
      customer: payment.customer_id,
      amount: Number(payment.amount),
      method: payment.method,
      transactionId: payment.transaction_id,
      status: payment.status,
      createdAt: payment.created_at,
      updatedAt: payment.updated_at,
    }));

    return res.status(200).json({
      success: true,
      count: formattedPayments.length,
      payments: formattedPayments,
    });
  } catch (error) {
    console.error("Payment History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load payment history.",
    });
  }
};

module.exports = {
  processDemoPayment,
  getMyPayments,
};
