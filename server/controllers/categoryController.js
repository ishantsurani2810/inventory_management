const Category = require('../models/Category');

/**
 * Fetches all available categories from the database, 
 * sorted alphabetically by name.
 */
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getCategories
};
