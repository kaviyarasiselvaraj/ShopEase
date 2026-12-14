
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");

const productRoutes = require("./routes/products");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const orderRoutes = require("./routes/orders");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Confirm which server file is running
console.log("====================================");
console.log("SHOP EASE SERVER FILE LOADED");
console.log("SERVER FILE:", __filename);
console.log("====================================");

// Home route
app.get("/", (req, res) => {
  res.send("ShopEase Backend is Running!");
});

// Database test
app.get("/api/test-db", (req, res) => {
  db.query("SELECT 1 AS result", (err, results) => {
    if (err) {
      console.error("Database Test Error:", err);

      return res.status(500).json({
        success: false,
        message: "Database connection failed"
      });
    }

    res.json({
      success: true,
      message: "ShopEase MySQL Database Connected!",
      data: results
    });
  });
});

// Product routes
app.use("/api/products", productRoutes);

// Authentication routes
app.use("/api/auth", authRoutes);

// User routes
app.use("/api/users", userRoutes);

// Orders route
app.use("/api/orders", orderRoutes);

// Direct order test route
app.get("/api/orders/test", (req, res) => {
  console.log("ORDER TEST ROUTE REACHED");

  res.json({
    success: true,
    message: "Orders route is working!"
  });
});

// Debug route
app.get("/check-auth", (req, res) => {
  res.json({
    success: true,
    message: "Server auth check working"
  });
});

// Print registered routes
console.log("Registered route checks:");
console.log("GET /");
console.log("GET /api/test-db");
console.log("GET /api/orders/test");
console.log("POST /api/orders");
console.log("GET /api/orders");

// 404 handler
app.use((req, res) => {
  console.log("404 ERROR:", req.method, req.originalUrl);

  res.status(404).json({
    success: false,
    message: "API route not found",
    requestedUrl: req.originalUrl,
    serverFile: __filename
  });
});

// Start server
const PORT = 5001;

app.listen(PORT, () => {
  console.log("====================================");
  console.log(`ShopEase server running on port ${PORT}`);
  console.log("====================================");
});
