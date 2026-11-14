const Restaurant = require('../models/Restaurant');
const RestaurantTable = require('../models/RestaurantTable');
const Reservation = require('../models/Reservation');
const { APPROVAL_STATUS, RESERVATION_STATUS } = require('../config/constants');

/**
 * Converts HH:mm string to minutes from midnight
 */
const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Checks if interval [startA, startA + durA] overlaps with [startB, startB + durB]
 */
const isTimeOverlapping = (startAStr, durA, startBStr, durB) => {
  const startA = timeToMinutes(startAStr);
  const endA = startA + durA;
  const startB = timeToMinutes(startBStr);
  const endB = startB + durB;

  return startA < endB && startB < endA;
};

/**
 * Validates restaurant operating hours and operating days
 */
const validateOperatingHours = (restaurant, dateStr, timeStr, durationMinutes = 90) => {
  const dateObj = new Date(`${dateStr}T00:00:00`);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayName = days[dateObj.getDay()];

  if (restaurant.operatingHours?.daysOpen && restaurant.operatingHours.daysOpen.length > 0) {
    if (!restaurant.operatingHours.daysOpen.includes(dayName)) {
      return {
        valid: false,
        message: `The restaurant is closed on ${dayName}s.`
      };
    }
  }

  const openMinutes = timeToMinutes(restaurant.operatingHours?.open || '10:00');
  const closeMinutes = timeToMinutes(restaurant.operatingHours?.close || '22:00');
  const bookingMinutes = timeToMinutes(timeStr);
  const finishMinutes = bookingMinutes + durationMinutes;

  if (closeMinutes > openMinutes) {
    // Normal single-day hours (e.g. 10:00 - 22:00)
    if (bookingMinutes < openMinutes || bookingMinutes >= closeMinutes) {
      return {
        valid: false,
        message: `Reservation time ${timeStr} is outside operating hours (${restaurant.operatingHours.open} - ${restaurant.operatingHours.close}).`
      };
    }
    if (finishMinutes > closeMinutes) {
      return {
        valid: false,
        message: `Dining duration (${durationMinutes} mins) exceeds closing time (${restaurant.operatingHours.close}). Please book an earlier slot.`
      };
    }
  } else {
    // Overnight hours (e.g. 18:00 - 02:00)
    const isWithin = bookingMinutes >= openMinutes || bookingMinutes < closeMinutes;
    if (!isWithin) {
      return {
        valid: false,
        message: `Reservation time ${timeStr} is outside operating hours (${restaurant.operatingHours.open} - ${restaurant.operatingHours.close}).`
      };
    }
  }

  return { valid: true };
};

/**
 * Checks table availability and finds conflict-free allocation
 */
const allocateTableOrDetectConflict = async ({
  restaurantId,
  reservationDate,
  reservationTime,
  durationMinutes = 90,
  guestCount,
  requestedTableId = null,
  excludeReservationId = null
}) => {
  // 1. Fetch restaurant and verify approval
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    return { success: false, statusCode: 404, message: 'Restaurant not found' };
  }

  if (restaurant.approvalStatus !== APPROVAL_STATUS.APPROVED || !restaurant.isActive) {
    return {
      success: false,
      statusCode: 400,
      message: 'Reservations cannot be made for restaurants that are not approved or inactive.'
    };
  }

  // 2. Validate operating hours & day
  const hoursCheck = validateOperatingHours(restaurant, reservationDate, reservationTime, durationMinutes);
  if (!hoursCheck.valid) {
    return { success: false, statusCode: 400, message: hoursCheck.message };
  }

  // 3. Fetch all active tables for restaurant
  const tables = await RestaurantTable.find({
    restaurant: restaurantId,
    isActive: true
  }).sort({ capacity: 1 });

  // 4. Fetch existing active reservations for that day
  const query = {
    restaurant: restaurantId,
    reservationDate,
    status: { $in: [RESERVATION_STATUS.PENDING, RESERVATION_STATUS.CONFIRMED] }
  };
  if (excludeReservationId) {
    query._id = { $ne: excludeReservationId };
  }

  const existingReservations = await Reservation.find(query);

  // If specific table requested
  if (requestedTableId) {
    const table = tables.find((t) => t._id.toString() === requestedTableId.toString());
    if (!table) {
      return { success: false, statusCode: 404, message: 'Requested table not found at this restaurant' };
    }

    if (table.capacity < guestCount) {
      return {
        success: false,
        statusCode: 400,
        message: `Table ${table.tableNumber} seats maximum ${table.capacity} guests (requested ${guestCount}).`
      };
    }

    // Check for overlap on this specific table
    const conflicting = existingReservations.some((res) => {
      if (res.table && res.table.toString() === requestedTableId.toString()) {
        return isTimeOverlapping(
          reservationTime,
          durationMinutes,
          res.reservationTime,
          res.durationMinutes || 90
        );
      }
      return false;
    });

    if (conflicting) {
      return {
        success: false,
        statusCode: 409,
        message: `Table ${table.tableNumber} is already booked for an overlapping time slot.`
      };
    }

    return { success: true, restaurant, allocatedTable: table };
  }

  // If tables exist in system, auto-allocate the best-fit table
  if (tables.length > 0) {
    const eligibleTables = tables.filter((t) => t.capacity >= guestCount);

    if (eligibleTables.length === 0) {
      return {
        success: false,
        statusCode: 400,
        message: `No tables at this restaurant can accommodate a party of ${guestCount} guests.`
      };
    }

    let allocatedTable = null;
    for (const table of eligibleTables) {
      const isBooked = existingReservations.some((res) => {
        if (res.table && res.table.toString() === table._id.toString()) {
          return isTimeOverlapping(
            reservationTime,
            durationMinutes,
            res.reservationTime,
            res.durationMinutes || 90
          );
        }
        return false;
      });

      if (!isBooked) {
        allocatedTable = table;
        break; // Best-fit table selected
      }
    }

    if (!allocatedTable) {
      return {
        success: false,
        statusCode: 409,
        message: `All tables accommodating ${guestCount} guests are fully booked at ${reservationTime} on ${reservationDate}. Please select another time.`
      };
    }

    return { success: true, restaurant, allocatedTable };
  }

  // Fallback: If restaurant hasn't configured specific tables yet, use total seating capacity
  const totalCapacity = restaurant.seatingCapacity || 50;
  let concurrentGuests = 0;

  for (const res of existingReservations) {
    if (isTimeOverlapping(reservationTime, durationMinutes, res.reservationTime, res.durationMinutes || 90)) {
      concurrentGuests += res.guestCount;
    }
  }

  if (concurrentGuests + guestCount > totalCapacity) {
    return {
      success: false,
      statusCode: 409,
      message: `The restaurant has reached maximum dining capacity for the requested time slot (${concurrentGuests}/${totalCapacity} seats occupied).`
    };
  }

  return { success: true, restaurant, allocatedTable: null };
};

module.exports = {
  timeToMinutes,
  isTimeOverlapping,
  validateOperatingHours,
  allocateTableOrDetectConflict
};
