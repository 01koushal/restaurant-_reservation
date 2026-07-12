/**
 * Custom error class used across the app so the centralized error handler
 * can attach the correct HTTP status code to every thrown error.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
