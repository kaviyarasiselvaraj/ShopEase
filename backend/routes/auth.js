
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

console.log("ShopEase AUTH ROUTES LOADED");

// TEST AUTHENTICATION ROUTE
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "ShopEase Auth Routes Working!"
  });
});

// USER REGISTRATION
router.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "All fields are required"
    });
  }

  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "Password must contain at least 6 characters"
    });
  }

  if (typeof name !== "string" || typeof email !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid name or email"
    });
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName || !cleanEmail) {
    return res.status(400).json({
      success: false,
      message: "Name and email cannot be empty"
    });
  }

  db.query(
    "SELECT id FROM users WHERE email = ?",
    [cleanEmail],
    async (err, results) => {
      if (err) {
        console.error("Email Check Error:", err);

        return res.status(500).json({
          success: false,
          message: "Database error"
        });
      }

      if (results.length > 0) {
        return res.status(409).json({
          success: false,
          message: "Email already registered"
        });
      }

      try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
          "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
          [cleanName, cleanEmail, hashedPassword],
          (insertError, result) => {
            if (insertError) {
              console.error("Registration Database Error:", insertError);

              return res.status(500).json({
                success: false,
                message: "Registration failed"
              });
            }

            return res.status(201).json({
              success: true,
              message: "Account created successfully",
              user: {
                id: result.insertId,
                name: cleanName,
                email: cleanEmail,
                role: "user"
              }
            });
          }
        );
      } catch (error) {
        console.error("Password Hash Error:", error);

        return res.status(500).json({
          success: false,
          message: "Internal server error"
        });
      }
    }
  );
});

// USER LOGIN
router.post("/login", (req, res) => {
  const { email, password } = req.body;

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

  const cleanEmail = email.trim().toLowerCase();

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [cleanEmail],
    async (err, results) => {
      if (err) {
        console.error("Login Database Error:", err);

        return res.status(500).json({
          success: false,
          message: "Database error"
        });
      }

      if (results.length === 0) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }

      const user = results[0];

      try {
        const isMatch = await bcrypt.compare(
          password,
          user.password
        );

        if (!isMatch) {
          return res.status(401).json({
            success: false,
            message: "Invalid email or password"
          });
        }

        if (!process.env.JWT_SECRET) {
          return res.status(500).json({
            success: false,
            message: "Server configuration error"
          });
        }

        const token = jwt.sign(
          {
            id: user.id,
            email: user.email,
            role: user.role
          },
          process.env.JWT_SECRET,
          { expiresIn: "1d" }
        );

        return res.json({
          success: true,
          message: "Login successful",
          token: token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
          }
        });

      } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
          success: false,
          message: "Login failed"
        });
      }
    }
  );
});

// GET LOGGED-IN USER PROFILE
router.get("/profile", verifyToken, (req, res) => {
  db.query(
    "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
    [req.user.id],
    (err, results) => {
      if (err) {
        console.error("Profile Error:", err);

        return res.status(500).json({
          success: false,
          message: "Database error"
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }

      res.json({
        success: true,
        message: "Profile fetched successfully",
        user: results[0]
      });
    }
  );
});

module.exports = router;
