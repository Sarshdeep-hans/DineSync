const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { requireRestaurantOwnership } = require('../middleware/ownershipMiddleware');
const { uploadMenuItemImage } = require('../middleware/uploadMiddleware');
const { validateMenuItemInput } = require('../validators/menuValidators');
const { ROLES } = require('../config/constants');

// Public route to view restaurant menu
router.get('/restaurant/:restaurantId', menuController.getRestaurantMenu);

// Owner protected routes
router.post(
  '/restaurant/:restaurantId',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  uploadMenuItemImage,
  validateMenuItemInput,
  menuController.createMenuItem
);

router.put(
  '/:id',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  uploadMenuItemImage,
  validateMenuItemInput,
  menuController.updateMenuItem
);

router.delete(
  '/:id',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  menuController.deleteMenuItem
);

router.patch(
  '/:id/toggle-availability',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  menuController.toggleAvailability
);

module.exports = router;
