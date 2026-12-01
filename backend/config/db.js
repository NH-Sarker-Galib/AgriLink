
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "agrilink_db",

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  connectTimeout: 20000
});

const connectDB = async () => {
  try {
    const connection = await pool.getConnection();

    console.log("MySQL Connected Successfully!");
    console.log("Database:", process.env.DB_NAME || "agrilink_db");

    connection.release();

    return pool;
  } catch (error) {
    console.error("MySQL Connection Failed:", error.message);
    throw error;
  }
};

module.exports = { pool, connectDB };
