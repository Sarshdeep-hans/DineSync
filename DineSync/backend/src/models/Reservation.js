const mongoose = require('mongoose');
const { RESERVATION_STATUS } = require('../config/constants');

const reservationSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer reference is required'],
      index: true
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Restaurant reference is required'],
      index: true
    },
    table: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RestaurantTable',
      default: null,
      index: true
    },
    reservationDate: {
      type: String,
      required: [true, 'Reservation date is required (YYYY-MM-DD)'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Reservation date must be in YYYY-MM-DD format']
    },
    reservationTime: {
      type: String,
      required: [true, 'Reservation time is required (HH:mm)'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Reservation time must be in HH:mm 24h format']
    },
    durationMinutes: {
      type: Number,
      default: 90,
      min: 30,
      max: 240
    },
    guestCount: {
      type: Number,
      required: [true, 'Guest count is required'],
      min: [1, 'Guest count must be at least 1'],
      max: [30, 'Guest count cannot exceed 30']
    },
    status: {
      type: String,
      enum: {
        values: Object.values(RESERVATION_STATUS),
        message: 'Invalid reservation status'
      },
      default: RESERVATION_STATUS.PENDING,
      index: true
    },
    specialRequests: {
      type: String,
      trim: true,
      maxlength: [500, 'Special requests cannot exceed 500 characters'],
      default: ''
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Indexes for conflict detection and fast querying
reservationSchema.index({ restaurant: 1, reservationDate: 1, status: 1 });
reservationSchema.index({ table: 1, reservationDate: 1, status: 1 });
reservationSchema.index({ customer: 1, createdAt: -1 });

const Reservation = mongoose.model('Reservation', reservationSchema);

module.exports = Reservation;
