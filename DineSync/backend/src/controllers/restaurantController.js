const Restaurant = require('../models/Restaurant');
const RestaurantTable = require('../models/RestaurantTable');
const MenuItem = require('../models/MenuItem');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { APPROVAL_STATUS, ROLES } = require('../config/constants');
const mongoose = require('mongoose');

/**
 * Public: List approved restaurants with search and filters
 */
const getPublicRestaurants = async (req, res, next) => {
  try {
    const { search, cuisine, city, priceRange, sort = 'createdAt' } = req.query;

    const query = {
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true
    };

    if (cuisine && cuisine.trim()) {
      query.cuisine = { $in: [new RegExp(`^${cuisine.trim()}$`, 'i')] };
    }

    if (city && city.trim()) {
      query['address.city'] = new RegExp(city.trim(), 'i');
    }

    if (priceRange) {
      query.priceRange = priceRange;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { description: searchRegex },
        { cuisine: searchRegex },
        { 'address.city': searchRegex },
        { 'address.street': searchRegex }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'name') sortOption = { name: 1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };
    if (sort === 'rating') sortOption = { averageRating: -1, reviewCount: -1 };

    const restaurants = await Restaurant.find(query)
      .select('-__v')
      .sort(sortOption);

    return successResponse(res, 200, 'Restaurants fetched successfully', {
      count: restaurants.length,
      restaurants
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Public: Get single restaurant details
 * If unapproved or inactive, only owner or admin can view
 */
const getRestaurantById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid restaurant ID');
    }

    const restaurant = await Restaurant.findById(id).populate('owner', 'name email phone');
    if (!restaurant) {
      return errorResponse(res, 404, 'Restaurant not found');
    }

    // Check approval visibility
    if (restaurant.approvalStatus !== APPROVAL_STATUS.APPROVED || !restaurant.isActive) {
      const isOwner = req.user && req.user._id.toString() === restaurant.owner._id.toString();
      const isAdmin = req.user && req.user.role === ROLES.ADMIN;

      if (!isOwner && !isAdmin) {
        return errorResponse(res, 404, 'Restaurant not found or is currently not available to the public');
      }
    }

    // Attach tables and menu count
    const tableCount = await RestaurantTable.countDocuments({ restaurant: restaurant._id, isActive: true });
    const menuItemCount = await MenuItem.countDocuments({ restaurant: restaurant._id });

    return successResponse(res, 200, 'Restaurant details retrieved', {
      restaurant,
      stats: {
        tableCount,
        menuItemCount
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Get the current owner's restaurant
 */
const getMyRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) {
      return successResponse(res, 200, 'No restaurant found for this owner', { restaurant: null });
    }

    const tableCount = await RestaurantTable.countDocuments({ restaurant: restaurant._id, isActive: true });
    const menuItemCount = await MenuItem.countDocuments({ restaurant: restaurant._id });

    return successResponse(res, 200, 'Owner restaurant retrieved', {
      restaurant,
      stats: {
        tableCount,
        menuItemCount
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Create restaurant profile
 */
const createRestaurant = async (req, res, next) => {
  try {
    // Check if owner already has a restaurant
    const existing = await Restaurant.findOne({ owner: req.user._id });
    if (existing) {
      return errorResponse(res, 409, 'You already have a registered restaurant profile');
    }

    const {
      name,
      description,
      cuisine,
      address,
      contact,
      operatingHours,
      priceRange,
      seatingCapacity,
      currency
    } = req.body;

    let cuisines = cuisine;
    if (typeof cuisines === 'string') {
      cuisines = cuisines.split(',').map((c) => c.trim()).filter(Boolean);
    }

    const restaurant = await Restaurant.create({
      owner: req.user._id,
      name,
      description,
      cuisine: cuisines,
      address: address || {},
      contact: contact || { phone: req.user.phone || '', email: req.user.email },
      operatingHours: operatingHours || {},
      priceRange: priceRange || '$$',
      currency: currency || 'INR',
      seatingCapacity: seatingCapacity ? Number(seatingCapacity) : 0,
      approvalStatus: APPROVAL_STATUS.PENDING
    });

    return successResponse(res, 201, 'Restaurant profile created and submitted for admin review', {
      restaurant
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Update restaurant profile
 */
const updateRestaurant = async (req, res, next) => {
  try {
    const restaurant = req.restaurant; // Attached by requireRestaurantOwnership middleware
    const allowedFields = [
      'name',
      'description',
      'cuisine',
      'address',
      'contact',
      'operatingHours',
      'priceRange',
      'seatingCapacity',
      'currency',
      'logoUrl'
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'cuisine' && typeof req.body[field] === 'string') {
          restaurant[field] = req.body[field].split(',').map((c) => c.trim()).filter(Boolean);
        } else {
          restaurant[field] = req.body[field];
        }
      }
    });

    await restaurant.save();

    return successResponse(res, 200, 'Restaurant profile updated successfully', {
      restaurant
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Upload logo and photos for restaurant
 */
const uploadMedia = async (req, res, next) => {
  try {
    const restaurant = req.restaurant;

    if (req.files) {
      if (req.files.logo && req.files.logo[0]) {
        restaurant.logoUrl = `/uploads/restaurants/${req.files.logo[0].filename}`;
      }
      if (req.files.images && req.files.images.length > 0) {
        const newPaths = req.files.images.map((f) => `/uploads/restaurants/${f.filename}`);
        restaurant.images = [...restaurant.images, ...newPaths];
      }
    } else if (req.file) {
      // Single upload
      if (req.body.type === 'logo') {
        restaurant.logoUrl = `/uploads/restaurants/${req.file.filename}`;
      } else {
        restaurant.images.push(`/uploads/restaurants/${req.file.filename}`);
      }
    }

    await restaurant.save();

    return successResponse(res, 200, 'Media uploaded successfully', {
      logoUrl: restaurant.logoUrl,
      images: restaurant.images
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner: Re-submit rejected restaurant for approval
 */
const submitForApproval = async (req, res, next) => {
  try {
    const restaurant = req.restaurant;
    restaurant.approvalStatus = APPROVAL_STATUS.PENDING;
    restaurant.rejectionReason = '';
    await restaurant.save();

    return successResponse(res, 200, 'Restaurant submitted for platform administrator approval', {
      restaurant
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicRestaurants,
  getRestaurantById,
  getMyRestaurant,
  createRestaurant,
  updateRestaurant,
  uploadMedia,
  submitForApproval
};
