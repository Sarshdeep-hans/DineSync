const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const mongoose = require('mongoose');

/**
 * Public: Get menu for a restaurant
 */
const getRestaurantMenu = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    const { category, dietaryType, availableOnly } = req.query;

    if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
      return errorResponse(res, 400, 'Invalid restaurant ID');
    }

    const query = { restaurant: restaurantId };

    if (category) {
      query.category = category;
    }

    if (dietaryType) {
      query.dietaryType = dietaryType;
    }

    if (availableOnly === 'true') {
      query.isAvailable = true;
    }

    const menuItems = await MenuItem.find(query).sort({ category: 1, name: 1 });

    // Group items by category for convenience
    const groupedMenu = menuItems.reduce((acc, item) => {
      const cat = item.category || 'Other';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});

    return successResponse(res, 200, 'Menu items retrieved successfully', {
      count: menuItems.length,
      menuItems,
      groupedMenu
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Create a menu item
 */
const createMenuItem = async (req, res, next) => {
  try {
    const restaurant = req.restaurant; // Verified by ownership middleware
    const {
      name,
      description,
      category,
      price,
      dietaryType,
      isChefSpecial,
      isAvailable
    } = req.body;

    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/menu/${req.file.filename}`;
    } else if (req.body.imageUrl) {
      imageUrl = req.body.imageUrl;
    }

    const menuItem = await MenuItem.create({
      restaurant: restaurant._id,
      name,
      description: description || '',
      category: category || 'Main Course',
      price: Number(price),
      imageUrl,
      dietaryType: dietaryType || 'Veg',
      isChefSpecial: isChefSpecial === 'true' || isChefSpecial === true,
      isAvailable: isAvailable !== 'false' && isAvailable !== false
    });

    return successResponse(res, 201, 'Menu item added successfully', { menuItem });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Update a menu item
 */
const updateMenuItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const restaurant = req.restaurant;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid menu item ID');
    }

    const menuItem = await MenuItem.findOne({ _id: id, restaurant: restaurant._id });
    if (!menuItem) {
      return errorResponse(res, 404, 'Menu item not found or does not belong to your restaurant');
    }

    const allowed = ['name', 'description', 'category', 'price', 'dietaryType', 'isChefSpecial', 'isAvailable'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'price') {
          menuItem[field] = Number(req.body[field]);
        } else if (field === 'isChefSpecial' || field === 'isAvailable') {
          menuItem[field] = req.body[field] === 'true' || req.body[field] === true;
        } else {
          menuItem[field] = req.body[field];
        }
      }
    });

    if (req.file) {
      menuItem.imageUrl = `/uploads/menu/${req.file.filename}`;
    }

    await menuItem.save();

    return successResponse(res, 200, 'Menu item updated successfully', { menuItem });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Delete a menu item
 */
const deleteMenuItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const restaurant = req.restaurant;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid menu item ID');
    }

    const menuItem = await MenuItem.findOneAndDelete({ _id: id, restaurant: restaurant._id });
    if (!menuItem) {
      return errorResponse(res, 404, 'Menu item not found or does not belong to your restaurant');
    }

    return successResponse(res, 200, 'Menu item deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Toggle item availability
 */
const toggleAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const restaurant = req.restaurant;

    const menuItem = await MenuItem.findOne({ _id: id, restaurant: restaurant._id });
    if (!menuItem) {
      return errorResponse(res, 404, 'Menu item not found or does not belong to your restaurant');
    }

    menuItem.isAvailable = !menuItem.isAvailable;
    await menuItem.save();

    return successResponse(res, 200, `Item marked as ${menuItem.isAvailable ? 'available' : 'unavailable'}`, {
      menuItem
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRestaurantMenu,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleAvailability
};
