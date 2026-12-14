const mongoose = require('mongoose');
const Review = require('../models/Review');
const Restaurant = require('../models/Restaurant');
const Reservation = require('../models/Reservation');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { RESERVATION_STATUS } = require('../config/constants');

// Recalculate a restaurant's average rating and review count, then save them on the restaurant
const updateRestaurantRating = async (restaurantId) => {
  const stats = await Review.aggregate([
    { $match: { restaurant: new mongoose.Types.ObjectId(restaurantId) } },
    { $group: { _id: '$restaurant', average: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);

  const average = stats.length ? Math.round(stats[0].average * 10) / 10 : 0;
  const count = stats.length ? stats[0].count : 0;
  await Restaurant.findByIdAndUpdate(restaurantId, { averageRating: average, reviewCount: count });
  return { averageRating: average, reviewCount: count };
};

/**
 * Public: reviews for one restaurant (newest first) + rating breakdown
 * GET /api/reviews/restaurant/:restaurantId
 */
const getRestaurantReviews = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
      return errorResponse(res, 400, 'Invalid restaurant ID');
    }

    const reviews = await Review.find({ restaurant: restaurantId })
      .populate('customer', 'name')
      .sort({ createdAt: -1 });

    // How many 5-star, 4-star ... 1-star reviews
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      breakdown[r.rating] += 1;
    });

    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = reviews.length ? Math.round((total / reviews.length) * 10) / 10 : 0;

    return successResponse(res, 200, 'Reviews fetched', {
      averageRating,
      reviewCount: reviews.length,
      breakdown,
      reviews
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Customer: add (or update) a review
 * POST /api/reviews/restaurant/:restaurantId   body: { rating: 1-5, comment }
 * Only customers who have a confirmed or completed booking at the restaurant can review.
 */
const addReview = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    const rating = Number(req.body.rating);
    const comment = (req.body.comment || '').trim();

    if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
      return errorResponse(res, 400, 'Invalid restaurant ID');
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return errorResponse(res, 400, 'Please choose a rating from 1 to 5 stars');
    }
    if (comment.length > 500) {
      return errorResponse(res, 400, 'Comment cannot exceed 500 characters');
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return errorResponse(res, 404, 'Restaurant not found');
    }

    const visited = await Reservation.exists({
      restaurant: restaurantId,
      customer: req.user._id,
      status: { $in: [RESERVATION_STATUS.CONFIRMED, RESERVATION_STATUS.COMPLETED] }
    });
    if (!visited) {
      return errorResponse(res, 403, 'You can review a restaurant after the restaurant confirms one of your bookings.');
    }

    // upsert: create the review, or update it if this customer already reviewed
    const review = await Review.findOneAndUpdate(
      { restaurant: restaurantId, customer: req.user._id },
      { rating, comment },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).populate('customer', 'name');

    const stats = await updateRestaurantRating(restaurantId);

    return successResponse(res, 201, 'Thanks for your review!', { review, ...stats });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRestaurantReviews, addReview, updateRestaurantRating };
