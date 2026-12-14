
const express = require("express");
const router = express.Router();
const db = require("../config/db");

const {
  verifyToken,
  verifyAdmin
} = require("../middleware/authMiddleware");

// GET ALL PRODUCTS - PUBLIC
router.get("/", (req, res) => {
  const sql = "SELECT * FROM products ORDER BY id DESC";

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Unable to fetch products"
      });
    }

    res.json({
      success: true,
      count: results.length,
      products: results
    });
  });
});

// GET SINGLE PRODUCT - PUBLIC
router.get("/:id", (req, res) => {
  const sql = "SELECT * FROM products WHERE id = ?";

  db.query(sql, [req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Unable to fetch product"
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      product: results[0]
    });
  });
});

// ADD PRODUCT - ADMIN ONLY
router.post("/", verifyToken, verifyAdmin, (req, res) => {
  const {
    name,
    category,
    subCategory,
    price,
    oldPrice,
    rating,
    image,
    description,
    colors,
    sizes,
    stock,
    tag
  } = req.body;

  if (!name || !category || price === undefined) {
    return res.status(400).json({
      success: false,
      message: "Name, category and price are required"
    });
  }

  const sql = `
    INSERT INTO products
    (name, category, subCategory, price, oldPrice, rating,
     image, description, colors, sizes, stock, tag)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    name,
    category,
    subCategory || null,
    price,
    oldPrice ?? null,
    rating ?? 0,
    image || null,
    description || null,
    JSON.stringify(colors || []),
    JSON.stringify(sizes || []),
    stock ?? 0,
    tag || null
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Unable to add product",
        error: err.message
      });
    }

    res.status(201).json({
      success: true,
      message: "Product added successfully",
      productId: result.insertId
    });
  });
});

// UPDATE PRODUCT - ADMIN ONLY
router.put("/:id", verifyToken, verifyAdmin, (req, res) => {
  const {
    name,
    category,
    subCategory,
    price,
    oldPrice,
    rating,
    image,
    description,
    colors,
    sizes,
    stock,
    tag
  } = req.body;

  const sql = `
    UPDATE products SET
      name = ?,
      category = ?,
      subCategory = ?,
      price = ?,
      oldPrice = ?,
      rating = ?,
      image = ?,
      description = ?,
      colors = ?,
      sizes = ?,
      stock = ?,
      tag = ?
    WHERE id = ?
  `;

  const values = [
    name,
    category,
    subCategory || null,
    price,
    oldPrice ?? null,
    rating ?? 0,
    image || null,
    description || null,
    JSON.stringify(colors || []),
    JSON.stringify(sizes || []),
    stock ?? 0,
    tag || null,
    req.params.id
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Unable to update product",
        error: err.message
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      message: "Product updated successfully"
    });
  });
});

// DELETE PRODUCT - ADMIN ONLY
router.delete("/:id", verifyToken, verifyAdmin, (req, res) => {
  const sql = "DELETE FROM products WHERE id = ?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Unable to delete product"
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully"
    });
  });
});

module.exports = router;
