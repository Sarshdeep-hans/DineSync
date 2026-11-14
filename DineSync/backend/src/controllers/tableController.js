const RestaurantTable = require('../models/RestaurantTable');
const Reservation = require('../models/Reservation');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { RESERVATION_STATUS } = require('../config/constants');
const mongoose = require('mongoose');

/**
 * Updates restaurant total tables and capacity metrics
 */
const syncRestaurantCapacity = async (restaurant) => {
  const tables = await RestaurantTable.find({ restaurant: restaurant._id, isActive: true });
  const totalTables = tables.length;
  const seatingCapacity = tables.reduce((sum, t) => sum + t.capacity, 0);

  restaurant.totalTables = totalTables;
  restaurant.seatingCapacity = seatingCapacity;
  await restaurant.save();
};

/**
 * Owner: Get all tables for their restaurant
 */
const getRestaurantTables = async (req, res, next) => {
  try {
    const restaurant = req.restaurant;
    const tables = await RestaurantTable.find({ restaurant: restaurant._id }).sort({ tableNumber: 1 });

    return successResponse(res, 200, 'Tables retrieved successfully', {
      count: tables.length,
      tables
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Create a new table
 */
const createTable = async (req, res, next) => {
  try {
    const restaurant = req.restaurant;
    const { tableNumber, capacity, location, description } = req.body;

    // Check duplicate table number for this restaurant
    const existing = await RestaurantTable.findOne({
      restaurant: restaurant._id,
      tableNumber: tableNumber.trim()
    });

    if (existing) {
      return errorResponse(res, 409, `Table '${tableNumber}' already exists in your restaurant`);
    }

    const table = await RestaurantTable.create({
      restaurant: restaurant._id,
      tableNumber: tableNumber.trim(),
      capacity: Number(capacity),
      location: location || 'Indoor',
      description: description || ''
    });

    await syncRestaurantCapacity(restaurant);

    return successResponse(res, 201, 'Table added successfully', { table });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Update a table
 */
const updateTable = async (req, res, next) => {
  try {
    const { id } = req.params;
    const restaurant = req.restaurant;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid table ID');
    }

    const table = await RestaurantTable.findOne({ _id: id, restaurant: restaurant._id });
    if (!table) {
      return errorResponse(res, 404, 'Table not found');
    }

    const { tableNumber, capacity, location, description, isActive } = req.body;

    if (tableNumber && tableNumber.trim() !== table.tableNumber) {
      const duplicate = await RestaurantTable.findOne({
        restaurant: restaurant._id,
        tableNumber: tableNumber.trim(),
        _id: { $ne: id }
      });
      if (duplicate) {
        return errorResponse(res, 409, `Table '${tableNumber}' already exists in your restaurant`);
      }
      table.tableNumber = tableNumber.trim();
    }

    if (capacity !== undefined) table.capacity = Number(capacity);
    if (location !== undefined) table.location = location;
    if (description !== undefined) table.description = description;
    if (isActive !== undefined) table.isActive = isActive;

    await table.save();
    await syncRestaurantCapacity(restaurant);

    return successResponse(res, 200, 'Table updated successfully', { table });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Delete a table
 */
const deleteTable = async (req, res, next) => {
  try {
    const { id } = req.params;
    const restaurant = req.restaurant;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid table ID');
    }

    // Check if table has active reservations in future
    const today = new Date().toISOString().split('T')[0];
    const activeBooking = await Reservation.findOne({
      table: id,
      reservationDate: { $gte: today },
      status: { $in: [RESERVATION_STATUS.PENDING, RESERVATION_STATUS.CONFIRMED] }
    });

    if (activeBooking) {
      return errorResponse(
        res,
        400,
        'Cannot delete table: It currently has active future reservations. Reassign or cancel those bookings first.'
      );
    }

    const table = await RestaurantTable.findOneAndDelete({ _id: id, restaurant: restaurant._id });
    if (!table) {
      return errorResponse(res, 404, 'Table not found');
    }

    await syncRestaurantCapacity(restaurant);

    return successResponse(res, 200, 'Table deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRestaurantTables,
  createTable,
  updateTable,
  deleteTable
};
