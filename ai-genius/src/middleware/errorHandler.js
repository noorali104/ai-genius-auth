/**
 * Centralized Error Handling Middleware
 *
 * Catches all errors forwarded via next(err) and returns
 * clean JSON responses with appropriate HTTP status codes.
 */
const globalErrorHandler = (err, req, res, next) => {
  // Default to 500 if no statusCode set
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  // Development: send full stack trace
  if (process.env.NODE_ENV === "development") {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      stack: err.stack,
    });
  }

  // Production: only send operational errors to client
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }

  // Programming or unknown error: don't leak details
  console.error("UNEXPECTED ERROR:", err);
  return res.status(500).json({
    status: "error",
    message: "Something went wrong on the server.",
  });
};

module.exports = globalErrorHandler;
