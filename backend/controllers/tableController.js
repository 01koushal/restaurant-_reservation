const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Table = require('../models/Table');

// @route   GET /api/tables
// @access  Private (any authenticated user)
const getTables = asyncHandler(async (req, res) => {
  const tables = await Table.find().sort({ tableNumber: 1 });
  res.status(200).json({ success: true, count: tables.length, data: tables });
});

// @route   POST /api/tables
// @access  Private (admin)
const createTable = asyncHandler(async (req, res) => {
  const { tableNumber, capacity } = req.body;

  const existing = await Table.findOne({ tableNumber });
  if (existing) {
    throw new ApiError(409, `Table number ${tableNumber} already exists`);
  }

  const table = await Table.create({ tableNumber, capacity });
  res.status(201).json({ success: true, message: 'Table created', data: table });
});

// @route   PUT /api/tables/:id
// @access  Private (admin)
const updateTable = asyncHandler(async (req, res) => {
  const { tableNumber, capacity, isActive } = req.body;

  const table = await Table.findById(req.params.id);
  if (!table) {
    throw new ApiError(404, 'Table not found');
  }

  if (tableNumber !== undefined && tableNumber !== table.tableNumber) {
    const existing = await Table.findOne({ tableNumber, _id: { $ne: table._id } });
    if (existing) {
      throw new ApiError(409, `Table number ${tableNumber} already exists`);
    }
    table.tableNumber = tableNumber;
  }
  if (capacity !== undefined) table.capacity = capacity;
  if (isActive !== undefined) table.isActive = isActive;

  await table.save();
  res.status(200).json({ success: true, message: 'Table updated', data: table });
});

// @route   DELETE /api/tables/:id
// @access  Private (admin)
const deleteTable = asyncHandler(async (req, res) => {
  const table = await Table.findById(req.params.id);
  if (!table) {
    throw new ApiError(404, 'Table not found');
  }

  await table.deleteOne();
  res.status(200).json({ success: true, message: 'Table deleted' });
});

module.exports = { getTables, createTable, updateTable, deleteTable };
