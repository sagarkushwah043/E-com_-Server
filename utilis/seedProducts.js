// backend/utils/seedProducts.js
const Product = require('../models/Product');

// Seed products from Fake Store API
const seedProducts = async () => {
  try {
    // Check if products already exist
    const existingProducts = await Product.countDocuments();
    
    if (existingProducts > 0) {
      console.log(`ℹ️  Database already has ${existingProducts} products. Skipping seed.`);
      return;
    }

    console.log('📦 Seeding products from Fake Store API...');

    // Dynamic import for node-fetch
    const fetch = (await import('node-fetch')).default;
    
    // Fetch products from Fake Store API
    const response = await fetch('https://fakestoreapi.com/products');
    
    if (!response.ok) {
      throw new Error('Failed to fetch products from Fake Store API');
    }
    
    const products = await response.json();
    
    // Insert only first 10 products
    const productsToInsert = products.slice(0, 10);
    
    await Product.insertMany(productsToInsert);
    
    console.log(`✅ Successfully seeded ${productsToInsert.length} products`);
    console.log('📊 Products by category:');
    
    // Show summary by category
    const summary = productsToInsert.reduce((acc, product) => {
      acc[product.category] = (acc[product.category] || 0) + 1;
      return acc;
    }, {});
    
    Object.entries(summary).forEach(([category, count]) => {
      console.log(`   - ${category}: ${count} products`);
    });
    
  } catch (error) {
    console.error('❌ Error seeding products:', error.message);
    throw error;
  }
};

// Utility to clear all products (for development)
const clearProducts = async () => {
  try {
    const result = await Product.deleteMany({});
    console.log(`🗑️  Deleted ${result.deletedCount} products`);
  } catch (error) {
    console.error('❌ Error clearing products:', error.message);
    throw error;
  }
};

// Utility to add custom products
const addCustomProducts = async (products) => {
  try {
    const result = await Product.insertMany(products);
    console.log(`✅ Added ${result.length} custom products`);
    return result;
  } catch (error) {
    console.error('❌ Error adding custom products:', error.message);
    throw error;
  }
};

module.exports = {
  seedProducts,
  clearProducts,
  addCustomProducts
};