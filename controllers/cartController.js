// backend/controllers/cartController.js
const CartItem = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res, next) => {
  try {
    const userId = req.userId || 'user123'; // Mock user
    
    const cartItems = await CartItem.find({ userId }).populate('productId');
    
    // Calculate total
    const total = cartItems.reduce((sum, item) => {
      return sum + (item.productId.price * item.quantity);
    }, 0);
    
    // Format response
    const items = cartItems.map(item => ({
      _id: item._id,
      product: item.productId,
      quantity: item.quantity,
      addedAt: item.addedAt
    }));
    
    res.json({
      success: true,
      data: {
        items,
        total: parseFloat(total.toFixed(2)),
        itemCount: items.length
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const userId = req.userId || 'user123'; // Mock user
    
    // Validate input
    if (!productId) {
      return res.status(400).json({
        success: false,
        error: 'Product ID is required'
      });
    }
    
    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        error: 'Quantity must be at least 1'
      });
    }
    
    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    if (!product.isAvailable()) {
      return res.status(400).json({
        success: false,
        error: 'Product is not available'
      });
    }
    
    // Check if item already in cart
    let cartItem = await CartItem.findOne({ userId, productId });
    
    if (cartItem) {
      // Update quantity
      cartItem.quantity += quantity;
      await cartItem.save();
      await cartItem.populate('productId');
      
      return res.json({
        success: true,
        message: 'Cart updated successfully',
        data: {
          _id: cartItem._id,
          product: cartItem.productId,
          quantity: cartItem.quantity
        }
      });
    }
    
    // Create new cart item
    cartItem = await CartItem.create({ userId, productId, quantity });
    await cartItem.populate('productId');
    
    res.status(201).json({
      success: true,
      message: 'Item added to cart',
      data: {
        _id: cartItem._id,
        product: cartItem.productId,
        quantity: cartItem.quantity
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:id
// @access  Private
exports.updateCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const userId = req.userId || 'user123';
    
    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        error: 'Valid quantity is required (minimum 1)'
      });
    }
    
    const cartItem = await CartItem.findOne({ _id: id, userId });
    
    if (!cartItem) {
      return res.status(404).json({
        success: false,
        error: 'Cart item not found'
      });
    }
    
    cartItem.quantity = quantity;
    await cartItem.save();
    await cartItem.populate('productId');
    
    res.json({
      success: true,
      message: 'Cart item updated successfully',
      data: {
        _id: cartItem._id,
        product: cartItem.productId,
        quantity: cartItem.quantity
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:id
// @access  Private
exports.removeFromCart = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.userId || 'user123';
    
    const cartItem = await CartItem.findOneAndDelete({ _id: id, userId });
    
    if (!cartItem) {
      return res.status(404).json({
        success: false,
        error: 'Cart item not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Item removed from cart'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = async (req, res, next) => {
  try {
    const userId = req.userId || 'user123';
    
    await CartItem.deleteMany({ userId });
    
    res.json({
      success: true,
      message: 'Cart cleared successfully'
    });
  } catch (error) {
    next(error);
  }
};