const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const { successResponse } = require('../utils/apiResponse');
const { APPROVAL_STATUS } = require('../config/constants');

// Escape special regex characters so text like "c++" or "(" is searched literally
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Public: live search suggestions for the search box dropdown
 * GET /api/search?q=piz
 * Returns up to 5 matching restaurants and up to 5 matching dishes
 * (only from approved and active restaurants).
 */
const getSearchSuggestions = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();

    // Too short: return empty lists instead of searching everything
    if (q.length < 2) {
      return successResponse(res, 200, 'Type at least 2 characters', { restaurants: [], dishes: [] });
    }

    const regex = new RegExp(escapeRegex(q), 'i');
    const visible = { approvalStatus: APPROVAL_STATUS.APPROVED, isActive: true };

    // 1. Restaurants whose name or cuisine matches
    const restaurants = await Restaurant.find({ ...visible, $or: [{ name: regex }, { cuisine: regex }] })
      .select('name cuisine address.city images logoUrl')
      .limit(5);

    // 2. Dishes whose name matches, only from restaurants customers can see
    const visibleIds = await Restaurant.find(visible).distinct('_id');
    const dishes = await MenuItem.find({ restaurant: { $in: visibleIds }, name: regex })
      .select('name price imageUrl dietaryType isAvailable restaurant')
      .populate('restaurant', 'name address.city currency')
      .limit(5);

    return successResponse(res, 200, 'Search suggestions fetched', { restaurants, dishes });
  } catch (error) {
    next(error);
  }
};

/**
 * Public: list of cities that have approved restaurants, for the city dropdown
 * GET /api/search/cities -> [{ city: 'Amritsar', state: 'Punjab', count: 2 }, ...]
 */
const getCities = async (req, res, next) => {
  try {
    const cities = await Restaurant.aggregate([
      { $match: { approvalStatus: APPROVAL_STATUS.APPROVED, isActive: true } },
      { $group: { _id: { city: '$address.city', state: '$address.state' }, count: { $sum: 1 } } },
      { $project: { _id: 0, city: '$_id.city', state: '$_id.state', count: 1 } },
      { $sort: { city: 1 } }
    ]);

    return successResponse(res, 200, 'Cities fetched', { cities });
  } catch (error) {
    next(error);
  }
};

/**
 * Public: cuisines served by approved restaurants, for the cuisine filter
 * GET /api/search/cuisines -> [{ name: 'Punjabi', count: 9 }, ...]
 */
const getCuisines = async (req, res, next) => {
  try {
    const cuisines = await Restaurant.aggregate([
      { $match: { approvalStatus: APPROVAL_STATUS.APPROVED, isActive: true } },
      { $unwind: '$cuisine' }, // one row per cuisine of each restaurant
      { $group: { _id: '$cuisine', count: { $sum: 1 } } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
      { $sort: { name: 1 } }
    ]);

    return successResponse(res, 200, 'Cuisines fetched', { cuisines });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSearchSuggestions, getCities, getCuisines };
