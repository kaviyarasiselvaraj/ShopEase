
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

// Get all registered users - Admin only
router.get("/", verifyToken, verifyAdmin, (req, res) => {
  const sql = `
    SELECT id, name, email, role
    FROM users
    ORDER BY id DESC
  `;

  db.query(sql, (error, results) => {
    if (error) {
      console.error("Users fetch error:", error);
      return res.status(500).json({
        success: false,
        message: "Unable to fetch users"
      });
    }

    res.json({
      success: true,
      users: results
    });
  });
});

module.exports = router;
