const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Reservation = require('../models/Reservation');
const { findAvailableTable } = require('../utils/tableAssignment');

const RESERVATION_DURATION_MINUTES = 60;

/**
 * Combines a "YYYY-MM-DD" date string with a "HH:mm" time string into a
 * single Date object, and returns both the start and the computed end
 * (start + fixed reservation duration).
 */
const buildReservationWindow = (reservationDate, startTime) => {
  const [hours, minutes] = startTime.split(':').map(Number);

  const startDateTime = new Date(reservationDate);
  startDateTime.setHours(hours, minutes, 0, 0);

  const endDateTime = new Date(startDateTime.getTime() + RESERVATION_DURATION_MINUTES * 60000);

  const endHours = String(endDateTime.getHours()).padStart(2, '0');
  const endMinutes = String(endDateTime.getMinutes()).padStart(2, '0');

  return { startDateTime, endDateTime, endTime: `${endHours}:${endMinutes}` };
};

// @route   POST /api/reservations
// @access  Private (customer)
const createReservation = asyncHandler(async (req, res) => {
  const { reservationDate, startTime, guestCount } = req.body;

  const parsedDate = new Date(reservationDate);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(400, 'reservationDate must be a valid date (YYYY-MM-DD)');
  }

  const { startDateTime, endDateTime, endTime } = buildReservationWindow(parsedDate, startTime);

  if (startDateTime.getTime() <= Date.now()) {
    throw new ApiError(400, 'Reservations cannot be made in the past');
  }

  const table = await findAvailableTable(guestCount, startDateTime, endDateTime);
  if (!table) {
    throw new ApiError(
      409,
      'No table is available for the selected date, time and party size. Please try a different slot.'
    );
  }

  const reservation = await Reservation.create({
    customer: req.user._id,
    table: table._id,
    reservationDate: parsedDate,
    startTime,
    endTime,
    startDateTime,
    endDateTime,
    guestCount,
    status: 'confirmed',
  });

  const populated = await reservation.populate('table', 'tableNumber capacity');

  res.status(201).json({
    success: true,
    message: `Reservation confirmed. You've been assigned table ${table.tableNumber}.`,
    data: populated,
  });
});

// @route   GET /api/reservations
// @access  Private (customer)
const getMyReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find({ customer: req.user._id })
    .populate('table', 'tableNumber capacity')
    .sort({ startDateTime: -1 });

  res.status(200).json({ success: true, count: reservations.length, data: reservations });
});

// @route   DELETE /api/reservations/:id
// @access  Private (customer, own reservation only)
const cancelMyReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);

  if (!reservation) {
    throw new ApiError(404, 'Reservation not found');
  }

  if (reservation.customer.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only cancel your own reservations');
  }

  if (reservation.status === 'cancelled') {
    throw new ApiError(400, 'This reservation is already cancelled');
  }

  reservation.status = 'cancelled';
  await reservation.save();

  res.status(200).json({ success: true, message: 'Reservation cancelled', data: reservation });
});

module.exports = { createReservation, getMyReservations, cancelMyReservation, buildReservationWindow };
