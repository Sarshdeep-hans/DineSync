const mongoose = require('mongoose');

// A customer's star rating and comment for a restaurant
const reviewSchema = new mongoose.Schema(
  {
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Restaurant reference is required'],
      index: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer reference is required']
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5']
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
      default: ''
    }
  },
  { timestamps: true }
);

// One review per customer per restaurant (posting again updates it)
reviewSchema.index({ restaurant: 1, customer: 1 }, { unique: true });

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;
