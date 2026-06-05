/**
 * Mock In-Memory Database
 * In a real application, replace this with MongoDB/PostgreSQL
 *
 * Passwords are pre-hashed using bcrypt (salt rounds: 10)
 * Plaintext passwords for testing:
 *   admin@aigenius.com      -> Admin@123
 *   premium@aigenius.com    -> Premium@123
 *   free@aigenius.com       -> Free@123
 */

const { v4: uuidv4 } = require("uuid");

// Pre-hashed passwords (bcrypt, 10 rounds)
const users = [
  {
    id: uuidv4(),
    email: "admin@aigenius.com",
    // Admin@123
    password: "$2a$10$a2UFnueXIk220Jor.gp1..E9NdxS8UCP2AuNJHfA0yND9HMpCzJZ2",
    role: "Admin",
  },
  {
    id: uuidv4(),
    email: "premium@aigenius.com",
    // Premium@123
    password: "$2a$10$v9NQYXtGvnoe0Ib1nSKdqeUHGYQnfgDQM7O9gNPZ7hKlmahTy27s2",
    role: "Premium_User",
  },
  {
    id: uuidv4(),
    email: "free@aigenius.com",
    // Free@123
    password: "$2a$10$5iOjk7eV3S4nL8q5xGghK.XUxaIHonKDtUXKZkAnGT0hZvBFu/C2y",
    role: "Free_User",
  },
];

/**
 * Whitelist of valid refresh tokens: Map<token, { userId, expiresAt }>
 * In production, store this in Redis or a DB table.
 */
const refreshTokenWhitelist = new Map();

// --- User helpers ---
const findUserByEmail = (email) =>
  users.find((u) => u.email === email) || null;

const findUserById = (id) => users.find((u) => u.id === id) || null;

const addUser = (user) => {
  users.push(user);
  return user;
};

// --- Refresh token helpers ---
const addRefreshToken = (token, userId, expiresAt) => {
  refreshTokenWhitelist.set(token, { userId, expiresAt });
};

const getRefreshToken = (token) => refreshTokenWhitelist.get(token) || null;

const deleteRefreshToken = (token) => refreshTokenWhitelist.delete(token);

const deleteAllRefreshTokensForUser = (userId) => {
  for (const [token, data] of refreshTokenWhitelist.entries()) {
    if (data.userId === userId) refreshTokenWhitelist.delete(token);
  }
};

module.exports = {
  findUserByEmail,
  findUserById,
  addUser,
  addRefreshToken,
  getRefreshToken,
  deleteRefreshToken,
  deleteAllRefreshTokensForUser,
};
