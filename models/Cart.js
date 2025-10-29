// backend/models/Cart.js
const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    default: 'user123', // Mock user for demo
    index: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
cartItemSchema.index({ userId: 1, productId: 1 }, { unique: true });

// Method to calculate item subtotal
cartItemSchema.methods.calculateSubtotal = async function() {
  await this.populate('productId');
  return this.productId.price * this.quantity;
};

// Static method to get cart total
cartItemSchema.statics.getCartTotal = async function(userId) {
  const cartItems = await this.find({ userId }).populate('productId');
  
  return cartItems.reduce((total, item) => {
    return total + (item.productId.price * item.quantity);
  }, 0);
};

// Static method to get cart item count
cartItemSchema.statics.getCartItemCount = async function(userId) {
  const cartItems = await this.find({ userId });
  return cartItems.reduce((count, item) => count + item.quantity, 0);
};

// Pre-save validation
cartItemSchema.pre('save', async function(next) {
  if (this.quantity < 1) {
    throw new Error('Quantity must be at least 1');
  }
  next();
});

const CartItem = mongoose.model('CartItem', cartItemSchema);

module.exports = CartItem;