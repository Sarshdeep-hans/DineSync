const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');
const { requireRestaurantOwnership, requireReservationOwnership } = require('../middleware/ownershipMiddleware');
const { validateReservationInput } = require('../validators/reservationValidators');
const { ROLES } = require('../config/constants');

// Public: free / booked time slots for a date (used by the time-slot picker)
router.get('/availability/:restaurantId', reservationController.getAvailability);

// Customer endpoints
router.post(
  '/',
  authenticate,
  requireRole(ROLES.CUSTOMER, ROLES.ADMIN),
  validateReservationInput,
  reservationController.createReservation
);

router.get('/my', authenticate, reservationController.getMyReservations);
router.patch('/:id/cancel', authenticate, reservationController.cancelReservation);

// Owner endpoints
router.get(
  '/restaurant/:restaurantId',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireRestaurantOwnership,
  reservationController.getRestaurantReservations
);

router.patch(
  '/:id/status',
  authenticate,
  requireRole(ROLES.OWNER, ROLES.ADMIN),
  requireReservationOwnership,
  reservationController.updateReservationStatus
);

module.exports = router;
