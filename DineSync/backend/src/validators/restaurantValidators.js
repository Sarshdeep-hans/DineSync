const { errorResponse } = require('../utils/apiResponse');

const validateRestaurantInput = (req, res, next) => {
  const { name, description, cuisine, address, contact, operatingHours } = req.body;
  const errors = [];

  if (req.method === 'POST') {
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      errors.push({ field: 'name', message: 'Restaurant name is required' });
    }

    if (!description || typeof description !== 'string' || description.trim().length === 0) {
      errors.push({ field: 'description', message: 'Restaurant description is required' });
    }

    // Cuisine could be array or comma-separated string
    let cuisines = cuisine;
    if (typeof cuisines === 'string') {
      cuisines = cuisines.split(',').map((c) => c.trim()).filter(Boolean);
      req.body.cuisine = cuisines;
    }
    if (!cuisines || !Array.isArray(cuisines) || cuisines.length === 0) {
      errors.push({ field: 'cuisine', message: 'At least one cuisine is required' });
    }

    if (!address || (typeof address === 'object' && !address.city)) {
      errors.push({ field: 'address.city', message: 'City is required in address' });
    }

    if (!contact || (typeof contact === 'object' && !contact.phone)) {
      errors.push({ field: 'contact.phone', message: 'Contact phone is required' });
    }
  }

  // If operatingHours provided, validate format
  if (operatingHours) {
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (operatingHours.open && !timeRegex.test(operatingHours.open)) {
      errors.push({ field: 'operatingHours.open', message: 'Open time must be in HH:mm 24h format' });
    }
    if (operatingHours.close && !timeRegex.test(operatingHours.close)) {
      errors.push({ field: 'operatingHours.close', message: 'Close time must be in HH:mm 24h format' });
    }
  }

  if (errors.length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

module.exports = {
  validateRestaurantInput
};
