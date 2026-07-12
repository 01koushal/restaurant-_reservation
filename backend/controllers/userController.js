const asyncHandler = require('../utils/asyncHandler');

// @route   GET /api/user/profile
// @access  Private (any authenticated user)
const getProfile = asyncHandler(async (req, res) => {
  const { _id, name, email, role, createdAt } = req.user;

  res.status(200).json({
    success: true,
    data: { id: _id, name, email, role, createdAt },
  });
});

module.exports = { getProfile };
