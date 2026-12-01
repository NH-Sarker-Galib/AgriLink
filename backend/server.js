
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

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

// Railway / reverse proxy support
app.set("trust proxy", 1);

// Frontend build directory
const frontendDist = path.join(__dirname, "../frontend/dist");
const frontendIndex = path.join(frontendDist, "index.html");

// CORS Configuration
const allowedOrigins = (
  process.env.FRONTEND_URLS ||
  "http://localhost:5173,http://localhost:5174"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      // and configured frontend origins.
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
        return callback(null, true);
      }

      return callback(new Error("CORS: Origin not allowed"));
    },
    credentials: true
  })
);

// Request parsers
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));

// Static uploaded files
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    fallthrough: true,
    maxAge: "7d"
  })
);

// API welcome route
app.get("/api", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to AgriLink API",
    version: "2.0.0"
  });
});

// Database health check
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

// Authentication API
app.use("/api/auth", authRoutes);

// Marketplace APIs
app.use("/api/listings", listingRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/location", locationRoutes);

// Catalog APIs
app.use("/api/catalog", catalogRoutes);
app.use("/api/countries", countryRoutes);

// Protected API
app.get("/api/protected", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You have accessed a protected route",
    user: req.user
  });
});

// Unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`
  });
});

// Serve React frontend in production
if (fs.existsSync(frontendIndex)) {
  app.use(
    express.static(frontendDist, {
      index: false,
      maxAge: "1d"
    })
  );

  // React Router fallback (Express 5 compatible)
  app.use((req, res, next) => {
    if (req.method !== "GET") {
      return next();
    }

    if (req.path.startsWith("/api/") || req.path === "/api") {
      return next();
    }

    res.sendFile(frontendIndex, (error) => {
      if (error) {
        next(error);
      }
    });
  });
} else {
  // Useful when running backend separately during development
  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to AgriLink API",
      version: "2.0.0",
      frontend: "Frontend build not found"
    });
  });
}

// General 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Global error handler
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

// Railway provides PORT automatically
const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log("-----------------------------------");
      console.log("AgriLink Server Started");
      console.log("Environment:", process.env.NODE_ENV || "development");
      console.log("Database: MySQL");
      console.log("Frontend:", fs.existsSync(frontendIndex) ? "Available" : "Not built");
      console.log(`Port: ${PORT}`);
      console.log("API: /api");
      console.log("Health: /api/health");
      console.log("-----------------------------------");
    });

    server.on("error", (error) => {
      console.error("HTTP Server Error:", error.message);
      process.exit(1);
    });

  } catch (error) {
    console.error("Failed to start AgriLink Server:", error.message);
    process.exit(1);
  }
};

startServer();
