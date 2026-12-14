const express = require('express');
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();

// Public: read a restaurant's reviews
router.get('/restaurant/:restaurantId', reviewController.getRestaurantReviews);

// Customer: add or update their review
router.post('/restaurant/:restaurantId', authenticate, requireRole(ROLES.CUSTOMER), reviewController.addReview);

module.exports = router;
