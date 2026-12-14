const mongoose = require('mongoose');
const { APPROVAL_STATUS } = require('../config/constants');

const restaurantSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Restaurant owner reference is required'],
      unique: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Restaurant name is required'],
      trim: true,
      maxlength: [120, 'Restaurant name cannot exceed 120 characters']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    cuisine: {
      type: [String],
      required: [true, 'At least one cuisine type is required'],
      validate: {
        validator: function (arr) {
          return Array.isArray(arr) && arr.length > 0;
        },
        message: 'At least one cuisine is required'
      }
    },
    address: {
      street: { type: String, trim: true, default: '' },
      city: { type: String, required: [true, 'City is required'], trim: true },
      state: { type: String, trim: true, default: '' },
      zipCode: { type: String, trim: true, default: '' }
    },
    contact: {
      phone: { type: String, required: [true, 'Contact phone is required'], trim: true },
      email: { type: String, trim: true, lowercase: true, default: '' }
    },
    operatingHours: {
      open: {
        type: String,
        required: true,
        default: '10:00',
        match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Open time must be in HH:mm 24h format (e.g., 10:00)']
      },
      close: {
        type: String,
        required: true,
        default: '22:00',
        match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Close time must be in HH:mm 24h format (e.g., 22:00)']
      },
      daysOpen: {
        type: [String],
        default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      }
    },
    logoUrl: {
      type: String,
      default: ''
    },
    images: {
      type: [String],
      default: []
    },
    approvalStatus: {
      type: String,
      enum: Object.values(APPROVAL_STATUS),
      default: APPROVAL_STATUS.PENDING,
      index: true
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true
    },
    priceRange: {
      type: String,
      enum: ['$', '$$', '$$$', '$$$$'],
      default: '$$'
    },
    seatingCapacity: {
      type: Number,
      default: 0,
      min: 0
    },
    // Currency used for menu prices: INR shows ₹, USD shows $
    currency: {
      type: String,
      enum: ['INR', 'USD'],
      default: 'INR'
    },
    // Kept up to date whenever a review is added (see reviewController.js)
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound text index for search
restaurantSchema.index({
  name: 'text',
  cuisine: 'text',
  'address.city': 'text',
  'address.state': 'text',
  description: 'text'
});

const Restaurant = mongoose.model('Restaurant', restaurantSchema);

module.exports = Restaurant;
