const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const {
  createReservation,
  getMyReservations,
  cancelMyReservation,
} = require('../controllers/reservationController');

const router = express.Router();

router.use(protect, authorize('customer'));

router.post(
  '/',
  [
    body('reservationDate').isISO8601().withMessage('reservationDate must be a valid date (YYYY-MM-DD)'),
    body('startTime')
      .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .withMessage('startTime must be in HH:mm 24-hour format'),
    body('guestCount').isInt({ min: 1 }).withMessage('guestCount must be greater than 0'),
  ],
  validate,
  createReservation
);

router.get('/', getMyReservations);
router.delete('/:id', cancelMyReservation);

module.exports = router;
