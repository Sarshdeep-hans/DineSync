const Restaurant = require('../models/Restaurant');
const Reservation = require('../models/Reservation');
const MenuItem = require('../models/MenuItem');
const RestaurantTable = require('../models/RestaurantTable');
const { errorResponse } = require('../utils/apiResponse');
const { ROLES } = require('../config/constants');
const mongoose = require('mongoose');

/**
 * Ensures the logged-in user is the owner of the specified restaurant (or an admin).
 * Context-aware: handles restaurant routes, menu item routes, and table routes.
 */
const requireRestaurantOwnership = async (req, res, next) => {
  try {
    let restaurant;

    if (req.params.restaurantId) {
      if (!mongoose.Types.ObjectId.isValid(req.params.restaurantId)) {
        return errorResponse(res, 400, 'Invalid restaurant ID format');
      }
      restaurant = await Restaurant.findById(req.params.restaurantId);
    } else if (req.baseUrl.includes('/restaurants') && req.params.id) {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return errorResponse(res, 400, 'Invalid restaurant ID format');
      }
      restaurant = await Restaurant.findById(req.params.id);
    } else if (req.baseUrl.includes('/menu') && req.params.id) {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return errorResponse(res, 400, 'Invalid menu item ID format');
      }
      const item = await MenuItem.findById(req.params.id);
      if (!item) {
        return errorResponse(res, 404, 'Menu item not found');
      }
      restaurant = await Restaurant.findById(item.restaurant);
    } else if (req.baseUrl.includes('/tables') && req.params.id) {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return errorResponse(res, 400, 'Invalid table ID format');
      }
      const table = await RestaurantTable.findById(req.params.id);
      if (!table) {
        return errorResponse(res, 404, 'Table not found');
      }
      restaurant = await Restaurant.findById(table.restaurant);
    } else if (req.body.restaurant) {
      if (!mongoose.Types.ObjectId.isValid(req.body.restaurant)) {
        return errorResponse(res, 400, 'Invalid restaurant ID format');
      }
      restaurant = await Restaurant.findById(req.body.restaurant);
    } else {
      // Look up owner's own restaurant
      restaurant = await Restaurant.findOne({ owner: req.user._id });
    }

    if (!restaurant) {
      return errorResponse(res, 404, 'Restaurant not found');
    }

    // Admins bypass ownership checks
    if (req.user.role === ROLES.ADMIN) {
      req.restaurant = restaurant;
      return next();
    }

    // Verify owner
    if (restaurant.owner.toString() !== req.user._id.toString()) {
      return errorResponse(
        res,
        403,
        'Forbidden: You are not authorized to manage this restaurant'
      );
    }

    req.restaurant = restaurant;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Ensures customer owns the reservation OR owner owns the restaurant for the reservation
 */
const requireReservationOwnership = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid reservation ID format');
    }

    const reservation = await Reservation.findById(id).populate('restaurant');
    if (!reservation) {
      return errorResponse(res, 404, 'Reservation not found');
    }

    if (req.user.role === ROLES.ADMIN) {
      req.reservation = reservation;
      return next();
    }

    const isCustomerOwner = reservation.customer.toString() === req.user._id.toString();
    const isRestaurantOwner =
      reservation.restaurant &&
      reservation.restaurant.owner.toString() === req.user._id.toString();

    if (!isCustomerOwner && !isRestaurantOwner) {
      return errorResponse(
        res,
        403,
        'Forbidden: You do not have permission to access or modify this reservation'
      );
    }

    req.reservation = reservation;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  requireRestaurantOwnership,
  requireReservationOwnership
};
