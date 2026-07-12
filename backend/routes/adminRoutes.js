const express = require('express');
const { body, query } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const {
  getAllReservations,
  updateReservation,
  cancelAnyReservation,
} = require('../controllers/adminController');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get(
  '/reservations',
  [query('date').optional().isISO8601().withMessage('date must be a valid date (YYYY-MM-DD)')],
  validate,
  getAllReservations
);
router.put(
  '/reservations/:id',
  [
    body('reservationDate').optional().isISO8601().withMessage('reservationDate must be a valid date (YYYY-MM-DD)'),
    body('startTime')
      .optional()
      .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .withMessage('startTime must be in HH:mm 24-hour format'),
    body('guestCount').optional().isInt({ min: 1 }).withMessage('guestCount must be greater than 0'),
    body('status').optional().isIn(['confirmed', 'cancelled']).withMessage('status must be confirmed or cancelled'),
  ],
  validate,
  updateReservation
);
router.delete('/reservations/:id', cancelAnyReservation);

module.exports = router;
