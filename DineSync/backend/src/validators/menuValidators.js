const { errorResponse } = require('../utils/apiResponse');
const { MENU_CATEGORIES, DIETARY_TYPES } = require('../config/constants');

const validateMenuItemInput = (req, res, next) => {
  const { name, category, price, dietaryType } = req.body;
  const errors = [];

  if (req.method === 'POST') {
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      errors.push({ field: 'name', message: 'Item name is required' });
    }

    if (price === undefined || price === null || isNaN(Number(price)) || Number(price) < 0) {
      errors.push({ field: 'price', message: 'Price must be a valid non-negative number' });
    }

    if (category && !MENU_CATEGORIES.includes(category)) {
      errors.push({
        field: 'category',
        message: `Category must be one of: ${MENU_CATEGORIES.join(', ')}`
      });
    }
  }

  if (price !== undefined && (isNaN(Number(price)) || Number(price) < 0)) {
    errors.push({ field: 'price', message: 'Price must be a valid non-negative number' });
  }

  if (category && !MENU_CATEGORIES.includes(category)) {
    errors.push({
      field: 'category',
      message: `Category must be one of: ${MENU_CATEGORIES.join(', ')}`
    });
  }

  if (dietaryType && !DIETARY_TYPES.includes(dietaryType)) {
    errors.push({
      field: 'dietaryType',
      message: `Dietary type must be one of: ${DIETARY_TYPES.join(', ')}`
    });
  }

  if (errors.length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

module.exports = {
  validateMenuItemInput
};
