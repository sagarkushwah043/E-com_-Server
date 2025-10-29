// backend/routes/checkout.js
const express = require('express');
const router = express.Router();
const {
  processCheckout,
  getOrder,
  getOrderHistory,
  cancelOrder
} = require('../controllers/checkoutController');

// Checkout route
router.post('/', processCheckout);

// Order management routes
router.get('/:orderId', getOrder);
router.get('/', getOrderHistory);
router.put('/:orderId/cancel', cancelOrder);

module.exports = router;