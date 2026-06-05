const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  parseExpiry,
} = require("../config/jwt");
const {
  findUserByEmail,
  findUserById,
  addUser,
  addRefreshToken,
  getRefreshToken,
  deleteRefreshToken,
  deleteAllRefreshTokensForUser,
} = require("../models/db");
const AppError = require("../utils/AppError");

// ─── Helper: build JWT payload (no sensitive data) ───────────────────────────
const buildPayload = (user) => ({
  id: user.id,
  email: user.email,
  role: user.role,
});

// ─── Helper: set refresh token cookie ────────────────────────────────────────
const setRefreshCookie = (res, token) => {
  const maxAge = parseExpiry(process.env.JWT_REFRESH_EXPIRES_IN || "7d");
  res.cookie("refreshToken", token, {
    httpOnly: true,   // not accessible via JS
    secure: process.env.NODE_ENV === "production", // HTTPS only in prod
    sameSite: "strict",
    maxAge,
  });
};

// ─── POST /api/auth/register ──────────────────────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    // Validate input
    if (!email || !password) {
      return next(new AppError("Email and password are required.", 400));
    }

    // Check duplicate email
    if (findUserByEmail(email)) {
      return next(new AppError("An account with this email already exists.", 409));
    }

    // Validate role (only allow known roles)
    const allowedRoles = ["Admin", "Premium_User", "Free_User"];
    const assignedRole = allowedRoles.includes(role) ? role : "Free_User";

    // Hash password with bcrypt (10 salt rounds)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = addUser({
      id: uuidv4(),
      email,
      password: hashedPassword,
      role: assignedRole,
    });

    res.status(201).json({
      status: "success",
      message: "Account created successfully.",
      data: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return next(new AppError("Email and password are required.", 400));
    }

    // 2. Find user
    const user = findUserByEmail(email);
    if (!user) {
      return next(new AppError("Invalid email or password.", 401));
    }

    // 3. Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return next(new AppError("Invalid email or password.", 401));
    }

    // 4. Build payload and generate tokens
    const payload = buildPayload(user);
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // 5. Store refresh token in whitelist with expiry
    const refreshExpiry = Date.now() + parseExpiry(process.env.JWT_REFRESH_EXPIRES_IN || "7d");
    addRefreshToken(refreshToken, user.id, refreshExpiry);

    // 6. Set refresh token as httpOnly cookie
    setRefreshCookie(res, refreshToken);

    // 7. Return access token in JSON response
    res.status(200).json({
      status: "success",
      message: "Login successful.",
      data: {
        accessToken,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/refresh ───────────────────────────────────────────────────
exports.refreshToken = async (req, res, next) => {
  try {
    // 1. Read refresh token from httpOnly cookie
    const token = req.cookies?.refreshToken;
    if (!token) {
      return next(new AppError("Refresh token not found. Please log in.", 401));
    }

    // 2. Verify token against whitelist (ensures it hasn't been revoked)
    const storedToken = getRefreshToken(token);
    if (!storedToken) {
      return next(
        new AppError("Refresh token is invalid or has been revoked. Please log in again.", 401)
      );
    }

    // 3. Check if token is expired in whitelist
    if (Date.now() > storedToken.expiresAt) {
      deleteRefreshToken(token);
      return next(new AppError("Refresh token has expired. Please log in again.", 401));
    }

    // 4. Verify JWT signature
    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch (err) {
      deleteRefreshToken(token); // clean up invalid token
      return next(new AppError("Invalid refresh token. Please log in again.", 401));
    }

    // 5. Find user and ensure they still exist
    const user = findUserById(decoded.id);
    if (!user) {
      return next(new AppError("User no longer exists.", 401));
    }

    // 6. Issue new Access Token
    const payload = buildPayload(user);
    const newAccessToken = generateAccessToken(payload);

    res.status(200).json({
      status: "success",
      message: "Access token refreshed successfully.",
      data: {
        accessToken: newAccessToken,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
exports.logout = (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      deleteRefreshToken(token); // revoke from whitelist
    }

    // Clear the cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(200).json({
      status: "success",
      message: "Logged out successfully.",
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/auth/logout-all ────────────────────────────────────────────────
// Revoke ALL refresh tokens for the authenticated user (all devices)
exports.logoutAll = (req, res, next) => {
  try {
    deleteAllRefreshTokensForUser(req.user.id);

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(200).json({
      status: "success",
      message: "Logged out from all devices.",
    });
  } catch (err) {
    next(err);
  }
};
