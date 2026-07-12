const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const { getTables, createTable, updateTable, deleteTable } = require('../controllers/tableController');

const router = express.Router();

router.get('/', protect, getTables);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('tableNumber').isInt({ min: 1 }).withMessage('tableNumber must be a positive integer'),
    body('capacity').isInt({ min: 1 }).withMessage('capacity must be a positive integer'),
  ],
  validate,
  createTable
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  [
    body('tableNumber').optional().isInt({ min: 1 }).withMessage('tableNumber must be a positive integer'),
    body('capacity').optional().isInt({ min: 1 }).withMessage('capacity must be a positive integer'),
    body('isActive').optional().isBoolean().withMessage('isActive must be true or false'),
  ],
  validate,
  updateTable
);
router.delete('/:id', protect, authorize('admin'), deleteTable);

module.exports = router;
