const express = require('express');
const router = express.Router();
const tableController = require('../controllers/tableController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { requireRestaurantOwnership } = require('../middleware/ownershipMiddleware');
const { validateTableInput } = require('../validators/tableValidators');
const { ROLES } = require('../config/constants');

// Owner routes
router.get(
  '/restaurant/:restaurantId',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  tableController.getRestaurantTables
);

router.post(
  '/restaurant/:restaurantId',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  validateTableInput,
  tableController.createTable
);

router.put(
  '/:id',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  validateTableInput,
  tableController.updateTable
);

router.delete(
  '/:id',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  tableController.deleteTable
);

module.exports = router;
