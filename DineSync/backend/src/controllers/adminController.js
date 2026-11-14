const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Reservation = require('../models/Reservation');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { APPROVAL_STATUS, ROLES } = require('../config/constants');
const mongoose = require('mongoose');

/**
 * Admin: Get dashboard stats
 */
const getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const customerCount = await User.countDocuments({ role: ROLES.CUSTOMER });
    const ownerCount = await User.countDocuments({ role: ROLES.OWNER });

    const totalRestaurants = await Restaurant.countDocuments();
    const pendingRestaurants = await Restaurant.countDocuments({ approvalStatus: APPROVAL_STATUS.PENDING });
    const approvedRestaurants = await Restaurant.countDocuments({ approvalStatus: APPROVAL_STATUS.APPROVED });
    const rejectedRestaurants = await Restaurant.countDocuments({ approvalStatus: APPROVAL_STATUS.REJECTED });

    const totalReservations = await Reservation.countDocuments();

    return successResponse(res, 200, 'Admin platform statistics fetched', {
      users: {
        total: totalUsers,
        customers: customerCount,
        owners: ownerCount
      },
      restaurants: {
        total: totalRestaurants,
        pending: pendingRestaurants,
        approved: approvedRestaurants,
        rejected: rejectedRestaurants
      },
      reservations: {
        total: totalReservations
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get pending restaurants awaiting approval
 */
const getPendingRestaurants = async (req, res, next) => {
  try {
    const restaurants = await Restaurant.find({ approvalStatus: APPROVAL_STATUS.PENDING })
      .populate('owner', 'name email phone createdAt')
      .sort({ createdAt: -1 });

    return successResponse(res, 200, 'Pending restaurants retrieved', {
      count: restaurants.length,
      restaurants
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all restaurants with filters
 */
const getAllRestaurants = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const query = {};

    if (status && Object.values(APPROVAL_STATUS).includes(status)) {
      query.approvalStatus = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { 'address.city': regex }, { cuisine: regex }];
    }

    const restaurants = await Restaurant.find(query)
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });

    return successResponse(res, 200, 'All restaurants fetched', {
      count: restaurants.length,
      restaurants
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Approve or Reject restaurant registration
 */
const reviewRestaurant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action, rejectionReason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid restaurant ID');
    }

    if (!['approve', 'reject'].includes(action)) {
      return errorResponse(res, 400, "Action must be either 'approve' or 'reject'");
    }

    const restaurant = await Restaurant.findById(id).populate('owner', 'name email');
    if (!restaurant) {
      return errorResponse(res, 404, 'Restaurant not found');
    }

    if (action === 'approve') {
      restaurant.approvalStatus = APPROVAL_STATUS.APPROVED;
      restaurant.rejectionReason = '';
    } else {
      restaurant.approvalStatus = APPROVAL_STATUS.REJECTED;
      restaurant.rejectionReason = rejectionReason || 'Registration did not meet platform guidelines';
    }

    await restaurant.save();

    return successResponse(
      res,
      200,
      `Restaurant successfully ${restaurant.approvalStatus}`,
      { restaurant }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Toggle restaurant active status
 */
const toggleRestaurantStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid restaurant ID');
    }

    const restaurant = await Restaurant.findById(id);
    if (!restaurant) {
      return errorResponse(res, 404, 'Restaurant not found');
    }

    restaurant.isActive = !restaurant.isActive;
    await restaurant.save();

    return successResponse(
      res,
      200,
      `Restaurant listing ${restaurant.isActive ? 'activated' : 'deactivated'}`,
      { restaurant }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all registered users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const query = {};

    if (role && [ROLES.CUSTOMER, ROLES.OWNER, ROLES.ADMIN].includes(role)) {
      query.role = role;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const users = await User.find(query).sort({ createdAt: -1 });

    return successResponse(res, 200, 'Users retrieved successfully', {
      count: users.length,
      users
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Toggle user active status
 */
const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, 'Invalid user ID');
    }

    if (id === req.user._id.toString()) {
      return errorResponse(res, 400, 'Admin cannot deactivate their own account');
    }

    const user = await User.findById(id);
    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    user.isActive = !user.isActive;
    await user.save();

    return successResponse(
      res,
      200,
      `User account ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      { user }
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats,
  getPendingRestaurants,
  getAllRestaurants,
  reviewRestaurant,
  toggleRestaurantStatus,
  getAllUsers,
  toggleUserStatus
};
