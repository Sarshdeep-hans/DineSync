const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurantController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { requireRestaurantOwnership } = require('../middleware/ownershipMiddleware');
const { uploadRestaurantImages } = require('../middleware/uploadMiddleware');
const { validateRestaurantInput } = require('../validators/restaurantValidators');
const { ROLES } = require('../config/constants');

// Public routes
router.get('/', restaurantController.getPublicRestaurants);
router.get('/:id', restaurantController.getRestaurantById);

// Owner routes (authenticated + role owner or admin)
router.get(
  '/owner/my-restaurant',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  restaurantController.getMyRestaurant
);

router.post(
  '/',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  validateRestaurantInput,
  restaurantController.createRestaurant
);

router.put(
  '/:id',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  validateRestaurantInput,
  restaurantController.updateRestaurant
);

router.post(
  '/:id/media',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  uploadRestaurantImages,
  restaurantController.uploadMedia
);

router.post(
  '/:id/submit-approval',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  restaurantController.submitForApproval
);

module.exports = router;
