const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Reservation = require('../models/Reservation');
const { findAvailableTable } = require('../utils/tableAssignment');
const { buildReservationWindow } = require('./reservationController');

// @route   GET /api/admin/reservations
// @query   date=YYYY-MM-DD (optional filter)
// @access  Private (admin)
const getAllReservations = asyncHandler(async (req, res) => {
  const { date } = req.query;
  const filter = {};

  if (date) {
    const dayStart = new Date(date);
    if (Number.isNaN(dayStart.getTime())) {
      throw new ApiError(400, 'date must be a valid date (YYYY-MM-DD)');
    }
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);
    filter.reservationDate = { $gte: dayStart, $lte: dayEnd };
  }

  const reservations = await Reservation.find(filter)
    .populate('customer', 'name email')
    .populate('table', 'tableNumber capacity')
    .sort({ startDateTime: 1 });

  res.status(200).json({ success: true, count: reservations.length, data: reservations });
});

// @route   PUT /api/admin/reservations/:id
// @desc    Update a reservation's date/time/guestCount/status. Re-runs the
//          table assignment logic if date/time/guestCount changes, so the
//          "no double booking" rule is enforced on updates too.
// @access  Private (admin)
const updateReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    throw new ApiError(404, 'Reservation not found');
  }

  const { reservationDate, startTime, guestCount, status } = req.body;

  // Simple status-only update (e.g. admin cancels a reservation)
  if (status && !reservationDate && !startTime && !guestCount) {
    reservation.status = status;
    await reservation.save();
    return res.status(200).json({ success: true, message: 'Reservation updated', data: reservation });
  }

  const nextDate = reservationDate ? new Date(reservationDate) : reservation.reservationDate;
  if (Number.isNaN(nextDate.getTime())) {
    throw new ApiError(400, 'reservationDate must be a valid date (YYYY-MM-DD)');
  }

  const nextStartTime = startTime || reservation.startTime;
  const nextGuestCount = guestCount || reservation.guestCount;
  const { startDateTime, endDateTime, endTime } = buildReservationWindow(nextDate, nextStartTime);

  if (status !== 'cancelled' && startDateTime.getTime() <= Date.now()) {
    throw new ApiError(400, 'Reservations cannot be updated to a past time');
  }

  const table = await findAvailableTable(nextGuestCount, startDateTime, endDateTime, {
    excludeReservationId: reservation._id,
  });
  if (!table) {
    throw new ApiError(409, 'No table is available for the requested change');
  }

  reservation.reservationDate = nextDate;
  reservation.startTime = nextStartTime;
  reservation.endTime = endTime;
  reservation.startDateTime = startDateTime;
  reservation.endDateTime = endDateTime;
  reservation.guestCount = nextGuestCount;
  reservation.table = table._id;
  if (status) reservation.status = status;

  await reservation.save();
  const populated = await reservation.populate([
    { path: 'table', select: 'tableNumber capacity' },
    { path: 'customer', select: 'name email' },
  ]);

  res.status(200).json({ success: true, message: 'Reservation updated', data: populated });
});

// @route   DELETE /api/admin/reservations/:id
// @access  Private (admin)
const cancelAnyReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    throw new ApiError(404, 'Reservation not found');
  }

  reservation.status = 'cancelled';
  await reservation.save();

  res.status(200).json({ success: true, message: 'Reservation cancelled', data: reservation });
});

module.exports = { getAllReservations, updateReservation, cancelAnyReservation };
