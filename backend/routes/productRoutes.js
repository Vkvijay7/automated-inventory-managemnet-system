const express = require('express');
const router = express.Router();
const {
  addProduct,
  getAllProducts,
  getProductById,
  updateStock
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', addProduct);
router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.put('/:id/stock',protect, updateStock);

module.exports = router;
