const mongoose = require('mongoose');
const { TABLE_LOCATIONS } = require('../config/constants');

const restaurantTableSchema = new mongoose.Schema(
  {
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Restaurant reference is required'],
      index: true
    },
    tableNumber: {
      type: String,
      required: [true, 'Table number or identifier is required'],
      trim: true,
      maxlength: [20, 'Table number cannot exceed 20 characters']
    },
    capacity: {
      type: Number,
      required: [true, 'Table capacity is required'],
      min: [1, 'Capacity must be at least 1 guest'],
      max: [30, 'Capacity cannot exceed 30 guests']
    },
    location: {
      type: String,
      enum: {
        values: TABLE_LOCATIONS,
        message: 'Invalid table location'
      },
      default: 'Indoor'
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate table identifiers within the same restaurant
restaurantTableSchema.index({ restaurant: 1, tableNumber: 1 }, { unique: true });

const RestaurantTable = mongoose.model('RestaurantTable', restaurantTableSchema);

module.exports = RestaurantTable;
