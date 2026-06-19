const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');

/**
 * Creates a new inventory product.
 * Validates unique names (case-insensitive), required fields, positive quantities,
 * and ensures assigned categories exist in the database.
 */
const createProduct = async (req, res, next) => {
  try {
    let { name, description, quantity, categories } = req.body;

    const errors = {};

    if (!name || typeof name !== 'string' || !name.trim()) {
      errors.name = 'Product name is required';
    } else {
      name = name.trim();
      const duplicate = await Product.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
      if (duplicate) {
        errors.name = 'A product with this name already exists';
      }
    }

    if (!description || typeof description !== 'string' || !description.trim()) {
      errors.description = 'Product description is required';
    } else {
      description = description.trim();
    }

    if (quantity === undefined || quantity === null || quantity === '') {
      errors.quantity = 'Quantity is required';
    } else {
      const parsedQty = Number(quantity);
      if (isNaN(parsedQty)) {
        errors.quantity = 'Quantity must be a valid number';
      } else if (parsedQty < 0) {
        errors.quantity = 'Quantity cannot be negative';
      } else {
        quantity = parsedQty;
      }
    }

    if (!categories) {
      errors.categories = 'Categories are required';
    } else {
      let categoryList = Array.isArray(categories) ? categories : [categories];
      categoryList = categoryList.filter(Boolean);

      if (categoryList.length === 0) {
        errors.categories = 'At least one category must be selected';
      } else {
        const validIds = categoryList.every(id => mongoose.Types.ObjectId.isValid(id));
        if (!validIds) {
          errors.categories = 'One or more category IDs are invalid';
        } else {
          const count = await Category.countDocuments({ _id: { $in: categoryList } });
          if (count !== categoryList.length) {
            errors.categories = 'One or more selected categories do not exist in the database';
          } else {
            categories = categoryList;
          }
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const product = await Product.create({
      name,
      description,
      quantity,
      categories
    });

    const populatedProduct = await Product.findById(product._id).populate('categories');

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: populatedProduct
    });
  } catch (error) {
    next(error);
  }
};


/**
 * Retrieves a list of products with support for pagination, 
 * name-based search, and category filtering.
 */
const getProducts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 5; 
    const skip = (page - 1) * limit;

    const { search, categories } = req.query;
    const queryFilter = {};

    if (search && search.trim()) {
      queryFilter.name = { $regex: search.trim(), $options: 'i' };
    }

    if (categories) {
      let categoryIds = [];
      if (Array.isArray(categories)) {
        categoryIds = categories;
      } else if (typeof categories === 'string') {
        categoryIds = categories.split(',').map(id => id.trim()).filter(Boolean);
      }

      const validCategoryIds = categoryIds.filter(id => mongoose.Types.ObjectId.isValid(id));
      if (validCategoryIds.length > 0) {
        queryFilter.categories = { $in: validCategoryIds };
      }
    }

    const totalProducts = await Product.countDocuments(queryFilter);

    const products = await Product.find(queryFilter)
      .populate('categories')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalProducts / limit);

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        page,
        limit,
        totalPages,
        totalProducts
      }
    });
  } catch (error) {
    next(error);
  }
};


/**
 * Deletes a specific product by its ID.
 */
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await Product.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Public
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    let { name, description, quantity, categories } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const errors = {};

    // 1. Validation: Name
    if (!name || typeof name !== 'string' || !name.trim()) {
      errors.name = 'Product name is required';
    } else {
      name = name.trim();
      // Case-insensitive uniqueness check (excluding current product)
      const duplicate = await Product.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: id }
      });
      if (duplicate) {
        errors.name = 'A product with this name already exists';
      }
    }

    // 2. Validation: Description
    if (!description || typeof description !== 'string' || !description.trim()) {
      errors.description = 'Product description is required';
    } else {
      description = description.trim();
    }

    // 3. Validation: Quantity
    if (quantity === undefined || quantity === null || quantity === '') {
      errors.quantity = 'Quantity is required';
    } else {
      const parsedQty = Number(quantity);
      if (isNaN(parsedQty)) {
        errors.quantity = 'Quantity must be a valid number';
      } else if (parsedQty < 0) {
        errors.quantity = 'Quantity cannot be negative';
      } else {
        quantity = parsedQty;
      }
    }

    // 4. Validation: Categories
    if (!categories) {
      errors.categories = 'Categories are required';
    } else {
      let categoryList = Array.isArray(categories) ? categories : [categories];
      categoryList = categoryList.filter(Boolean);

      if (categoryList.length === 0) {
        errors.categories = 'At least one category must be selected';
      } else {
        const validIds = categoryList.every(id => mongoose.Types.ObjectId.isValid(id));
        if (!validIds) {
          errors.categories = 'One or more category IDs are invalid';
        } else {
          const count = await Category.countDocuments({ _id: { $in: categoryList } });
          if (count !== categoryList.length) {
            errors.categories = 'One or more selected categories do not exist';
          } else {
            categories = categoryList;
          }
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { name, description, quantity, categories },
      { new: true, runValidators: true }
    ).populate('categories');

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  getProducts,
  deleteProduct,
  updateProduct
};

