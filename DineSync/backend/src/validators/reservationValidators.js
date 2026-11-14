const { errorResponse } = require('../utils/apiResponse');

const validateReservationInput = (req, res, next) => {
  const { restaurantId, reservationDate, reservationTime, guestCount } = req.body;
  const errors = [];

  if (!restaurantId) {
    errors.push({ field: 'restaurantId', message: 'Restaurant ID is required' });
  }

  if (!reservationDate || !/^\d{4}-\d{2}-\d{2}$/.test(reservationDate)) {
    errors.push({ field: 'reservationDate', message: 'Valid reservation date is required (YYYY-MM-DD)' });
  } else {
    // Check if date is in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const bookingDate = new Date(`${reservationDate}T00:00:00`);
    if (isNaN(bookingDate.getTime()) || bookingDate < today) {
      errors.push({ field: 'reservationDate', message: 'Reservation date cannot be in the past' });
    }
  }

  if (!reservationTime || !/^([01]\d|2[0-3]):[0-5]\d$/.test(reservationTime)) {
    errors.push({ field: 'reservationTime', message: 'Valid reservation time is required in HH:mm 24h format' });
  }

  if (guestCount === undefined || isNaN(Number(guestCount)) || Number(guestCount) < 1 || Number(guestCount) > 30) {
    errors.push({ field: 'guestCount', message: 'Guest count must be a number between 1 and 30' });
  }

  if (errors.length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

module.exports = {
  validateReservationInput
};
