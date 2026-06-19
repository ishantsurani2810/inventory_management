const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const seedCategories = require('./scripts/seed');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const errorHandler = require('./middleware/errorMiddleware');

/**
 * Entry point for the Product Inventory API.
 * Initializes middleware, connects to MongoDB, and registers API routes.
 */
dotenv.config();

// Initialize database connection and seed categories if empty
connectDB().then(async () => {
  await seedCategories();
});

const app = express();

app.use(cors());
app.use(express.json());

// Main API Endpoints
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Product Inventory System API is running...' });
});

// Global error handling for standard JSON responses
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

