
const express = require("express");
const router = express.Router();
const db = require("../config/db");

const {
  verifyToken,
  verifyAdmin,
} = require("../middleware/authMiddleware");

// PLACE NEW ORDER - LOGGED-IN USERS
router.post("/", verifyToken, (req, res) => {
  const {
    customer,
    items,
    payment,
    subtotal,
    discount,
    delivery,
    total,
  } = req.body;

  if (
    !customer ||
    !customer.fullName ||
    !customer.email ||
    !customer.phone ||
    !customer.address ||
    !customer.city ||
    !customer.state ||
    !customer.pincode ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide complete order details",
    });
  }

  const paymentMethod = payment || "Cash on Delivery";

  const allowedPayments = [
    "Cash on Delivery",
    "UPI",
    "Credit/Debit Card",
  ];

  if (!allowedPayments.includes(paymentMethod)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment method",
    });
  }

  const connection = db;

  connection.beginTransaction((transactionError) => {
    if (transactionError) {
      return res.status(500).json({
        success: false,
        message: "Unable to start order transaction",
      });
    }

    const productIds = items.map((item) => Number(item.id));

    if (
      productIds.some((id) => !Number.isInteger(id) || id <= 0) ||
      items.some(
        (item) =>
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) <= 0
      )
    ) {
      return connection.rollback(() => {
        res.status(400).json({
          success: false,
          message: "Invalid product or quantity",
        });
      });
    }

    const placeholders = productIds.map(() => "?").join(",");

    const productSql = `
      SELECT id, name, price, stock, image
      FROM products
      WHERE id IN (${placeholders})
      FOR UPDATE
    `;

    connection.query(productSql, productIds, (productError, products) => {
      if (productError) {
        return connection.rollback(() => {
          res.status(500).json({
            success: false,
            message: "Unable to verify products",
          });
        });
      }

      if (products.length !== new Set(productIds).size) {
        return connection.rollback(() => {
          res.status(400).json({
            success: false,
            message: "One or more products are unavailable",
          });
        });
      }

      const productMap = new Map(
        products.map((product) => [Number(product.id), product])
      );

      let calculatedSubtotal = 0;
      const orderItems = [];

      for (const item of items) {
        const product = productMap.get(Number(item.id));
        const quantity = Number(item.quantity);

        if (!product || Number(product.stock) < quantity) {
          return connection.rollback(() => {
            res.status(400).json({
              success: false,
              message: `${product?.name || "Product"} has insufficient stock`,
            });
          });
        }

        const price = Number(product.price);

        calculatedSubtotal += price * quantity;

        orderItems.push({
          product,
          quantity,
          price,
          size: item.selectedSize || item.size || null,
          color: item.selectedColor || item.color || null,
        });
      }

      // Server calculates the final amount.
      const calculatedDiscount =
        Number(discount) > 0
          ? Math.min(calculatedSubtotal * 0.1, calculatedSubtotal)
          : 0;

      const calculatedDelivery =
        calculatedSubtotal >= 999 ? 0 : 49;

      const calculatedTotal =
        calculatedSubtotal -
        calculatedDiscount +
        calculatedDelivery;

      const orderSql = `
        INSERT INTO orders (
          user_id,
          customer_name,
          email,
          phone,
          address,
          city,
          state,
          pincode,
          payment_method,
          subtotal,
          discount,
          delivery,
          total
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const orderValues = [
        req.user.id,
        customer.fullName,
        customer.email,
        customer.phone,
        customer.address,
        customer.city,
        customer.state,
        customer.pincode,
        paymentMethod,
        calculatedSubtotal,
        calculatedDiscount,
        calculatedDelivery,
        calculatedTotal,
      ];

      connection.query(orderSql, orderValues, (orderError, result) => {
        if (orderError) {
          return connection.rollback(() => {
            res.status(500).json({
              success: false,
              message: "Unable to create order",
            });
          });
        }

        const orderId = result.insertId;

        const itemSql = `
          INSERT INTO order_items (
            order_id,
            product_id,
            product_name,
            price,
            quantity,
            selected_size,
            selected_color,
            image
          )
          VALUES ?
        `;

        const itemValues = orderItems.map((item) => [
          orderId,
          item.product.id,
          item.product.name,
          item.price,
          item.quantity,
          item.size,
          item.color,
          item.product.image,
        ]);

        connection.query(itemSql, [itemValues], (itemError) => {
          if (itemError) {
            return connection.rollback(() => {
              res.status(500).json({
                success: false,
                message: "Unable to save order items",
              });
            });
          }

          let completed = 0;
          let stockError = null;

          orderItems.forEach((item) => {
            const stockSql = `
              UPDATE products
              SET stock = stock - ?
              WHERE id = ? AND stock >= ?
            `;

            connection.query(
              stockSql,
              [item.quantity, item.product.id, item.quantity],
              (updateError, updateResult) => {
                if (
                  updateError ||
                  updateResult.affectedRows === 0
                ) {
                  stockError = updateError || new Error("Stock update failed");
                }

                completed++;

                if (completed === orderItems.length) {
                  if (stockError) {
                    return connection.rollback(() => {
                      res.status(400).json({
                        success: false,
                        message: "Unable to update product stock",
                      });
                    });
                  }

                  connection.commit((commitError) => {
                    if (commitError) {
                      return connection.rollback(() => {
                        res.status(500).json({
                          success: false,
                          message: "Unable to complete order",
                        });
                      });
                    }

                    res.status(201).json({
                      success: true,
                      message: "Order placed successfully!",
                      orderId,
                      total: calculatedTotal,
                    });
                  });
                }
              }
            );
          });
        });
      });
    });
  });
});

// GET ALL ORDERS - ADMIN ONLY
router.get("/", verifyToken, verifyAdmin, (req, res) => {
  const sql = `
    SELECT
      o.*,
      oi.id AS item_id,
      oi.product_id,
      oi.product_name,
      oi.price AS item_price,
      oi.quantity,
      oi.selected_size,
      oi.selected_color,
      oi.image AS item_image
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    ORDER BY o.created_at DESC
  `;

  db.query(sql, (error, results) => {
    if (error) {
      console.error("Orders fetch error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to fetch orders",
      });
    }

    const ordersMap = new Map();

    results.forEach((row) => {
      if (!ordersMap.has(row.id)) {
        ordersMap.set(row.id, {
          id: row.id,
          user_id: row.user_id,
          customer_name: row.customer_name,
          email: row.email,
          phone: row.phone,
          address: row.address,
          city: row.city,
          state: row.state,
          pincode: row.pincode,
          payment_method: row.payment_method,
          subtotal: row.subtotal,
          discount: row.discount,
          delivery: row.delivery,
          total: row.total,
          status: row.status,
          created_at: row.created_at,
          items: [],
        });
      }

      if (row.item_id) {
        ordersMap.get(row.id).items.push({
          id: row.item_id,
          product_id: row.product_id,
          name: row.product_name,
          price: row.item_price,
          quantity: row.quantity,
          size: row.selected_size,
          color: row.selected_color,
          image: row.item_image,
        });
      }
    });

    res.json({
      success: true,
      orders: Array.from(ordersMap.values()),
    });
  });
});

// UPDATE ORDER STATUS - ADMIN ONLY
router.patch("/:id/status", verifyToken, verifyAdmin, (req, res) => {
  const { status } = req.body;

  const allowedStatuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order status",
    });
  }

  const sql = "UPDATE orders SET status = ? WHERE id = ?";

  db.query(sql, [status, req.params.id], (error, result) => {
    if (error) {
      return res.status(500).json({
        success: false,
        message: "Unable to update order status",
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      message: "Order status updated successfully",
    });
  });
});

module.exports = router;
