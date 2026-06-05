require("dotenv").config();
const app = require("./app");

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════╗
║          AI-Genius Auth Server Running           ║
╠══════════════════════════════════════════════════╣
║  Port    : ${PORT}                                  ║
║  Mode    : ${(process.env.NODE_ENV || "development").padEnd(38)}║
╠══════════════════════════════════════════════════╣
║  Test Accounts:                                  ║
║  admin@aigenius.com    / Admin@123               ║
║  premium@aigenius.com  / Premium@123             ║
║  free@aigenius.com     / Free@123                ║
╚══════════════════════════════════════════════════╝
  `);
});

// Handle unhandled promise rejections gracefully
process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION:", err.name, err.message);
  server.close(() => process.exit(1));
});
