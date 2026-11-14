const { errorResponse } = require('../utils/apiResponse');
const { TABLE_LOCATIONS } = require('../config/constants');

const validateTableInput = (req, res, next) => {
  const { tableNumber, capacity, location } = req.body;
  const errors = [];

  if (req.method === 'POST') {
    if (!tableNumber || typeof tableNumber !== 'string' || tableNumber.trim().length === 0) {
      errors.push({ field: 'tableNumber', message: 'Table number is required' });
    }

    if (capacity === undefined || isNaN(Number(capacity)) || Number(capacity) < 1 || Number(capacity) > 30) {
      errors.push({ field: 'capacity', message: 'Capacity must be a number between 1 and 30' });
    }
  }

  if (capacity !== undefined && (isNaN(Number(capacity)) || Number(capacity) < 1 || Number(capacity) > 30)) {
    errors.push({ field: 'capacity', message: 'Capacity must be a number between 1 and 30' });
  }

  if (location && !TABLE_LOCATIONS.includes(location)) {
    errors.push({
      field: 'location',
      message: `Location must be one of: ${TABLE_LOCATIONS.join(', ')}`
    });
  }

  if (errors.length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

module.exports = {
  validateTableInput
};
