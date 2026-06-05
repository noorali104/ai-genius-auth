const express = require("express");
const cookieParser = require("cookie-parser");
const AppError = require("./utils/AppError");
const globalErrorHandler = require("./middleware/errorHandler");
const authRoutes = require("./routes/authRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

// ─── Core Middleware ──────────────────────────────────────────────────────────
app.use(express.json());           // parse JSON bodies
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());           // parse cookies (needed for refresh token)

// ─── Routes ──────────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    status: "success",
    message: "AI-Genius API is running.",
    version: "1.0.0",
    endpoints: {
      auth: {
        register: "POST /api/auth/register",
        login: "POST /api/auth/login",
        refresh: "POST /api/auth/refresh",
        logout: "POST /api/auth/logout",
        logoutAll: "POST /api/auth/logout-all (protected)",
      },
      ai: {
        freeModel: "GET /api/ai/free-model (all authenticated users)",
        premiumModel: "POST /api/ai/premium-model (Premium_User, Admin)",
        purgeCache: "DELETE /api/ai/purge-cache (Admin only)",
      },
    },
    testAccounts: {
      admin: { email: "admin@aigenius.com", password: "Admin@123" },
      premium: { email: "premium@aigenius.com", password: "Premium@123" },
      free: { email: "free@aigenius.com", password: "Free@123" },
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.all("*", (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found on this server.`, 404));
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(globalErrorHandler);

module.exports = app;
