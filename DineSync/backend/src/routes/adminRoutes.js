const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { ROLES } = require('../config/constants');

// All routes here strictly require ADMIN role
router.use(authenticate, requireRole(ROLES.ADMIN));

router.get('/stats', adminController.getStats);
router.get('/restaurants/pending', adminController.getPendingRestaurants);
router.get('/restaurants', adminController.getAllRestaurants);
router.patch('/restaurants/:id/review', adminController.reviewRestaurant);
router.patch('/restaurants/:id/toggle-status', adminController.toggleRestaurantStatus);
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/toggle-status', adminController.toggleUserStatus);

module.exports = router;
