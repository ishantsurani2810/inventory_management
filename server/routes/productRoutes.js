const express = require('express');
const router = express.Router();
const { createProduct, getProducts, deleteProduct, updateProduct } = require('../controllers/productController');

router.post('/', createProduct);
router.get('/', getProducts);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

module.exports = router;
