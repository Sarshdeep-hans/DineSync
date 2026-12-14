const Reservation = require('../models/Reservation');
const Restaurant = require('../models/Restaurant');
const RestaurantTable = require('../models/RestaurantTable');
const { allocateTableOrDetectConflict, getAvailableSlots } = require('../services/reservationService');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { RESERVATION_STATUS, ROLES } = require('../config/constants');
const mongoose = require('mongoose');

/**
 * Customer: Create a table reservation
 */
const createReservation = async (req, res, next) => {
  try {
    const {
      restaurantId,
      reservationDate,
      reservationTime,
      guestCount,
      tableId,
      specialRequests
    } = req.body;

    const diningDuration = parseInt(process.env.DEFAULT_DINING_DURATION, 10) || 90;

    // Run conflict & availability validation
    const allocationResult = await allocateTableOrDetectConflict({
      restaurantId,
      reservationDate,
      reservationTime,
      durationMinutes: diningDuration,
      guestCount: Number(guestCount),
      requestedTableId: tableId || null
    });

    if (!allocationResult.success) {
      return errorResponse(res, allocationResult.statusCode, allocationResult.message);
    }

    const reservation = await Reservation.create({
      customer: req.user._id,
      restaurant: restaurantId,
      table: allocationResult.allocatedTable ? allocationResult.allocatedTable._id : null,
      reservationDate,
      reservationTime,
      durationMinutes: diningDuration,
      guestCount: Number(guestCount),
      status: RESERVATION_STATUS.PENDING,
      specialRequests: specialRequests || ''
    });

    const populated = await Reservation.findById(reservation._id)
      .populate('restaurant', 'name address contact operatingHours logoUrl')
      .populate('table', 'tableNumber capacity location');

    return successResponse(
      res,
      201,
      'Reservation request submitted successfully. Awaiting restaurant confirmation.',
      { reservation: populated }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Customer: Get personal reservation history
 */
const getMyReservations = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { customer: req.user._id };

    if (status && Object.values(RESERVATION_STATUS).includes(status)) {
      query.status = status;
    }

    const reservations = await Reservation.find(query)
      .populate('restaurant', 'name address contact operatingHours logoUrl cuisine')
      .populate('table', 'tableNumber capacity location')
      .sort({ reservationDate: -1, reservationTime: -1 });

    return successResponse(res, 200, 'Reservations fetched successfully', {
      count: reservations.length,
      reservations
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Customer: Cancel an eligible reservation
 */
const cancelReservation = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid reservation ID');
    }

    const reservation = await Reservation.findOne({
      _id: id,
      customer: req.user._id
    });

    if (!reservation) {
      return errorResponse(res, 404, 'Reservation not found');
    }

    if ([RESERVATION_STATUS.CANCELLED, RESERVATION_STATUS.REJECTED].includes(reservation.status)) {
      return errorResponse(res, 400, `Reservation is already ${reservation.status}`);
    }

    if (reservation.status === RESERVATION_STATUS.COMPLETED) {
      return errorResponse(res, 400, 'Cannot cancel a completed reservation');
    }

    reservation.status = RESERVATION_STATUS.CANCELLED;
    await reservation.save();

    return successResponse(res, 200, 'Reservation cancelled successfully', { reservation });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Get all reservations for their restaurant
 */
const getRestaurantReservations = async (req, res, next) => {
  try {
    const restaurant = req.restaurant; // Verified by requireRestaurantOwnership
    const { status, date } = req.query;

    const query = { restaurant: restaurant._id };

    if (status && Object.values(RESERVATION_STATUS).includes(status)) {
      query.status = status;
    }

    if (date) {
      query.reservationDate = date;
    }

    const reservations = await Reservation.find(query)
      .populate('customer', 'name email phone')
      .populate('table', 'tableNumber capacity location')
      .sort({ reservationDate: 1, reservationTime: 1 });

    return successResponse(res, 200, 'Restaurant reservations fetched successfully', {
      count: reservations.length,
      reservations
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Confirm or reject a reservation
 */
const updateReservationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason, tableId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid reservation ID');
    }

    const allowedStatuses = [
      RESERVATION_STATUS.CONFIRMED,
      RESERVATION_STATUS.REJECTED,
      RESERVATION_STATUS.COMPLETED
    ];

    if (!allowedStatuses.includes(status)) {
      return errorResponse(
        res,
        400,
        `Status must be one of: ${allowedStatuses.join(', ')}`
      );
    }

    const reservation = req.reservation || await Reservation.findById(id).populate('restaurant');
    if (!reservation) {
      return errorResponse(res, 404, 'Reservation not found');
    }

    if (reservation.status === RESERVATION_STATUS.CANCELLED) {
      return errorResponse(res, 400, 'Cannot update a customer-cancelled reservation');
    }

    const restaurantId = reservation.restaurant?._id || reservation.restaurant;

    // If confirming and changing table or allocating table
    if (status === RESERVATION_STATUS.CONFIRMED) {
      const targetTableId = tableId || reservation.table;
      if (targetTableId) {
        // Re-verify no conflicts
        const conflictCheck = await allocateTableOrDetectConflict({
          restaurantId,
          reservationDate: reservation.reservationDate,
          reservationTime: reservation.reservationTime,
          durationMinutes: reservation.durationMinutes,
          guestCount: reservation.guestCount,
          requestedTableId: targetTableId,
          excludeReservationId: reservation._id
        });

        if (!conflictCheck.success) {
          return errorResponse(res, 409, `Cannot confirm: ${conflictCheck.message}`);
        }
        reservation.table = targetTableId;
      }
    }

    reservation.status = status;
    if (status === RESERVATION_STATUS.REJECTED) {
      reservation.rejectionReason = rejectionReason || 'Declined by restaurant';
    }

    await reservation.save();

    const updated = await Reservation.findById(reservation._id)
      .populate('customer', 'name email phone')
      .populate('table', 'tableNumber capacity location');

    return successResponse(
      res,
      200,
      `Reservation ${status} successfully`,
      { reservation: updated }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Public: which time slots can be booked on a date
 * GET /api/reservations/availability/:restaurantId?date=YYYY-MM-DD&guests=2
 */
const getAvailability = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    const { date } = req.query;
    const guests = Number(req.query.guests) || 2;

    if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
      return errorResponse(res, 400, 'Invalid restaurant ID');
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) {
      return errorResponse(res, 400, 'date must be in YYYY-MM-DD format');
    }

    const result = await getAvailableSlots({ restaurantId, reservationDate: date, guestCount: guests });
    if (!result.success) {
      return errorResponse(res, result.statusCode, result.message);
    }

    return successResponse(res, 200, 'Availability fetched', {
      closed: result.closed,
      message: result.message,
      slots: result.slots
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAvailability,
  createReservation,
  getMyReservations,
  cancelReservation,
  getRestaurantReservations,
  updateReservationStatus
};
