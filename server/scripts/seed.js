const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Category = require('../models/Category');
const connectDB = require('../config/db');

// Load env vars if run standalone
dotenv.config({ path: path.join(__dirname, '../.env') });

const categories = [
  { name: 'Electronics' },
  { name: 'Clothing' },
  { name: 'Home & Kitchen' },
  { name: 'Books' },
  { name: 'Sports' }
];

const seedCategories = async () => {
  try {
    // Connect to database if not already connected
    if (mongoose.connection.readyState === 0) {
      await connectDB();
    }

    // Seed default categories if they do not exist
    for (const cat of categories) {
      const exists = await Category.findOne({ name: { $regex: new RegExp(`^${cat.name}$`, 'i') } });
      if (!exists) {
        await Category.create(cat);
        console.log(`Seeded category: ${cat.name}`);
      } else {
        console.log(`Category already exists: ${cat.name}`);
      }
    }

    console.log('Category seeding check completed successfully.');

    // Close connection if running standalone
    if (require.main === module) {
      mongoose.connection.close();
      console.log('Database connection closed.');
      process.exit(0);
    }
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    if (require.main === module) {
      process.exit(1);
    }
  }
};

// If run directly from terminal
if (require.main === module) {
  seedCategories();
}

module.exports = seedCategories;
