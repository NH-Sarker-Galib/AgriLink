require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const { pool, connectDB } = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const listingRoutes = require("./routes/listingRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const locationRoutes = require("./routes/locationRoutes");

const catalogRoutes = require("./routes/catalogRoutes");
const countryRoutes = require("./routes/countryRoutes");

const { protect } = require("./middleware/authMiddleware");

const app = express();

const allowedOrigins = (
  process.env.FRONTEND_URLS ||
  "http://localhost:5173,http://localhost:5174"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("CORS: Origin not allowed"));
    },
    credentials: true
  })
);

app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    fallthrough: true,
    maxAge: "7d"
  })
);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to AgriLink API",
    version: "2.0.0"
  });
});

app.get("/api/health", async (_req, res) => {
  try {
    await pool.execute("SELECT 1");

    res.status(200).json({
      success: true,
      message: "AgriLink API and MySQL Database are running",
      database: "Connected"
    });
  } catch (error) {
    console.error("MySQL Health Check Failed:", error.message);

    res.status(503).json({
      success: false,
      message: "Database connection is unavailable",
      database: "Disconnected"
    });
  }
});

// Existing APIs
app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/location", locationRoutes);

// New APIs
app.use("/api/catalog", catalogRoutes);
app.use("/api/countries", countryRoutes);

app.get("/api/protected", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You have accessed a protected route",
    user: req.user
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

app.use((error, _req, res, _next) => {
  console.error("Server Error:", error.message);

  if (error.message?.startsWith("CORS:")) {
    return res.status(403).json({
      success: false,
      message: "Access denied by CORS policy"
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large"
    });
  }

  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body"
    });
  }

  const statusCode = error.statusCode || error.status || 500;

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500
        ? "Internal server error"
        : error.message || "Something went wrong"
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("-----------------------------------");
      console.log("AgriLink Backend Started");
      console.log("Database: MySQL");
      console.log(`Port: ${PORT}`);
      console.log(`API URL: http://localhost:${PORT}/api`);
      console.log("-----------------------------------");
    });
  } catch (error) {
    console.error("Failed to start AgriLink Server:", error.message);
    process.exit(1);
  }
};

startServer();