const express = require('express');
const router = express.Router();
const { getMostSoldProducts, getRestockRecommendations } = require('../controllers/analyticsController');
const { protect, managerOnly } = require('../middleware/authMiddleware');

router.get('/top-products', getMostSoldProducts);
router.get('/recommendations', getRestockRecommendations);

module.exports = router;
