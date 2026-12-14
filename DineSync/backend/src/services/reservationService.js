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

// "1170" minutes -> "19:30"
const minutesToTime = (mins) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

/**
 * Builds the list of 30-minute booking slots for one day and marks each one
 * available or not, using the same overlap rules as a real booking.
 * Returns { closed, message, slots: [{ time, available, reason }] }
 */
const getAvailableSlots = async ({ restaurantId, reservationDate, guestCount = 2, durationMinutes = 90 }) => {
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    return { success: false, statusCode: 404, message: 'Restaurant not found' };
  }

  // Closed on this weekday?
  const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
    new Date(`${reservationDate}T00:00:00`).getDay()
  ];
  const daysOpen = restaurant.operatingHours?.daysOpen || [];
  if (daysOpen.length > 0 && !daysOpen.includes(dayName)) {
    return { success: true, closed: true, message: `Closed on ${dayName}s`, slots: [] };
  }

  const open = timeToMinutes(restaurant.operatingHours?.open || '10:00');
  let close = timeToMinutes(restaurant.operatingHours?.close || '22:00');
  if (close <= open) close = 24 * 60; // overnight hours: offer slots until midnight

  const tables = await RestaurantTable.find({ restaurant: restaurantId, isActive: true });
  const eligibleTables = tables.filter((t) => t.capacity >= guestCount);
  const reservations = await Reservation.find({
    restaurant: restaurantId,
    reservationDate,
    status: { $in: [RESERVATION_STATUS.PENDING, RESERVATION_STATUS.CONFIRMED] }
  });

  // Slots that start in the past (today) can't be booked
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const nowMinutes = reservationDate === todayStr ? now.getHours() * 60 + now.getMinutes() : -1;

  const slots = [];
  // First slot rounded up to the next half hour, last slot must finish before closing
  for (let start = Math.ceil(open / 30) * 30; start + durationMinutes <= close && start < 24 * 60; start += 30) {
    const time = minutesToTime(start);
    let available = true;
    let reason = '';

    if (start <= nowMinutes) {
      available = false;
      reason = 'Past';
    } else if (tables.length > 0) {
      if (eligibleTables.length === 0) {
        available = false;
        reason = 'No table big enough';
      } else {
        // Available if at least one big-enough table has no overlapping booking
        const freeTable = eligibleTables.some(
          (table) =>
            !reservations.some(
              (r) =>
                r.table &&
                r.table.toString() === table._id.toString() &&
                isTimeOverlapping(time, durationMinutes, r.reservationTime, r.durationMinutes || 90)
            )
        );
        if (!freeTable) {
          available = false;
          reason = 'Fully booked';
        }
      }
    } else {
      // No tables configured: compare with total seating capacity
      const seated = reservations
        .filter((r) => isTimeOverlapping(time, durationMinutes, r.reservationTime, r.durationMinutes || 90))
        .reduce((sum, r) => sum + r.guestCount, 0);
      if (seated + guestCount > (restaurant.seatingCapacity || 50)) {
        available = false;
        reason = 'Fully booked';
      }
    }

    slots.push({ time, available, reason });
  }

  return { success: true, closed: false, message: '', slots };
};

module.exports = {
  timeToMinutes,
  isTimeOverlapping,
  validateOperatingHours,
  allocateTableOrDetectConflict,
  getAvailableSlots
};
