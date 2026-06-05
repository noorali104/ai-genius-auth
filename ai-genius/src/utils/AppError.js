/**
 * AppError — Custom operational error class
 * Allows us to attach HTTP status codes to errors
 * and distinguish them from unexpected programming errors.
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = statusCode >= 400 && statusCode < 500 ? "fail" : "error";
    this.isOperational = true; // mark as trusted, known error

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
