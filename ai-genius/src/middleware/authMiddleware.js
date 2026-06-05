const { verifyAccessToken } = require("../config/jwt");
const AppError = require("../utils/AppError");

/**
 * protect — Authentication Middleware
 *
 * Reads Authorization: Bearer <token> header,
 * verifies the JWT, and attaches decoded payload to req.user.
 */
const protect = (req, res, next) => {
  try {
    // 1. Extract token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(
        new AppError("Access denied. No token provided.", 401)
      );
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return next(new AppError("Access denied. Token is missing.", 401));
    }

    // 2. Verify signature and expiry
    const decoded = verifyAccessToken(token);

    // 3. Attach user payload to request (id, email, role)
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return next(
        new AppError("Access token has expired. Please refresh your token.", 401)
      );
    }
    if (err.name === "JsonWebTokenError") {
      return next(new AppError("Invalid token. Authentication failed.", 401));
    }
    next(err);
  }
};

/**
 * restrictTo — Authorization Middleware Factory
 *
 * Usage: restrictTo("Admin", "Premium_User")
 * Returns middleware that allows only users with specified roles.
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("You must be logged in.", 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access forbidden. Required role(s): ${roles.join(", ")}. Your role: ${req.user.role}.`,
          403
        )
      );
    }

    next();
  };
};

module.exports = { protect, restrictTo };
