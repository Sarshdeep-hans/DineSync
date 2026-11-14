const mongoose = require('mongoose');
const { MENU_CATEGORIES, DIETARY_TYPES } = require('../config/constants');

const menuItemSchema = new mongoose.Schema(
  {
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Restaurant reference is required'],
      index: true
    },
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: ''
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: MENU_CATEGORIES,
        message: 'Invalid menu category'
      },
      default: 'Main Course',
      index: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative']
    },
    imageUrl: {
      type: String,
      default: ''
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true
    },
    dietaryType: {
      type: String,
      enum: {
        values: DIETARY_TYPES,
        message: 'Invalid dietary type'
      },
      default: 'Veg'
    },
    isChefSpecial: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

menuItemSchema.index({ restaurant: 1, category: 1 });
menuItemSchema.index({ name: 'text', description: 'text' });

const MenuItem = mongoose.model('MenuItem', menuItemSchema);

module.exports = MenuItem;
