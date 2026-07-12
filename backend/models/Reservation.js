const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    table: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Table',
      required: true,
    },
    // Calendar date of the reservation (time portion normalized to 00:00 UTC)
    reservationDate: {
      type: Date,
      required: true,
    },
    // "HH:mm" 24-hour format, kept for easy display on the frontend
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    // Absolute timestamps derived from reservationDate + start/end time.
    // These are what the overlap-detection query actually uses.
    startDateTime: {
      type: Date,
      required: true,
    },
    endDateTime: {
      type: Date,
      required: true,
    },
    guestCount: {
      type: Number,
      required: [true, 'Guest count is required'],
      min: [1, 'Guest count must be greater than 0'],
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

// Speeds up the overlap query, which always filters by table + date range + status
reservationSchema.index({ table: 1, startDateTime: 1, endDateTime: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);
