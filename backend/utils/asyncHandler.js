/**
 * Wraps an async route handler so that any thrown/rejected error is
 * forwarded to the centralized Express error handler via next(error),
 * instead of needing a try/catch block in every controller.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
