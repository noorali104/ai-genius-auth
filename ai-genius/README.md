# AI-Genius — JWT Auth & RBAC Backend

> **MA 216 – Web Engineering and AI | Assignment 03**
> Secure, stateless authentication and authorization subsystem using Node.js/Express and JSON Web Tokens (JWT).

---

## Features Implemented

| Task | Feature | Status |
|------|---------|--------|
| Task 1 | Mock DB with bcrypt-hashed passwords + Login endpoint | ✅ |
| Task 1 | Access Token (15m) in JSON response | ✅ |
| Task 1 | Refresh Token (7d) in httpOnly, secure, sameSite=strict cookie | ✅ |
| Task 2 | JWT payload: id, email, role (no sensitive data) | ✅ |
| Task 2 | `protect` middleware — reads Bearer token, verifies, attaches req.user | ✅ |
| Task 3 | POST /api/auth/refresh — verifies cookie, checks whitelist, issues new access token | ✅ |
| Task 4 | `restrictTo(...roles)` authorization middleware factory | ✅ |
| Task 4 | GET /api/ai/free-model — all authenticated users | ✅ |
| Task 4 | POST /api/ai/premium-model — Premium_User & Admin | ✅ |
| Task 4 | DELETE /api/ai/purge-cache — Admin only | ✅ |
| Security | No plaintext passwords — bcrypt with 10 salt rounds | ✅ |
| Security | All secrets in .env via dotenv | ✅ |
| Security | Centralized error handling — 401/403 with clean JSON | ✅ |

---

## Project Structure

```
ai-genius/
├── src/
│   ├── server.js              # Entry point
│   ├── app.js                 # Express app setup
│   ├── config/
│   │   └── jwt.js             # Token generation & verification helpers
│   ├── controllers/
│   │   ├── authController.js  # Register, Login, Refresh, Logout
│   │   └── aiController.js    # Mock AI endpoints
│   ├── middleware/
│   │   ├── authMiddleware.js  # protect + restrictTo
│   │   └── errorHandler.js   # Global error handler
│   ├── models/
│   │   └── db.js              # In-memory mock database
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── aiRoutes.js
│   └── utils/
│       └── AppError.js        # Custom error class
├── postman/
│   └── AI-Genius-Collection.json
├── .env.example
├── .env                       # NOT committed to git
├── package.json
└── README.md
```

---

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file
cp .env.example .env
# Edit .env and fill in your JWT secrets

# 3. Start the server
npm run dev       # development (nodemon)
npm start         # production
```

Server runs at: **http://localhost:3000**

---

## API Endpoints

### Auth Routes

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Create account |
| POST | `/api/auth/login` | Public | Login, get tokens |
| POST | `/api/auth/refresh` | Public (cookie) | Refresh access token |
| POST | `/api/auth/logout` | Public | Revoke refresh token |
| POST | `/api/auth/logout-all` | Protected | Revoke all sessions |

### AI Routes (all require `Authorization: Bearer <token>`)

| Method | Endpoint | Required Role | Description |
|--------|----------|---------------|-------------|
| GET | `/api/ai/free-model` | Any logged-in user | Free AI response |
| POST | `/api/ai/premium-model` | Premium_User, Admin | Premium AI model |
| DELETE | `/api/ai/purge-cache` | Admin | Clear AI cache |

---

## Test Accounts (pre-seeded)

| Email | Password | Role |
|-------|----------|------|
| admin@aigenius.com | Admin@123 | Admin |
| premium@aigenius.com | Premium@123 | Premium_User |
| free@aigenius.com | Free@123 | Free_User |

---

## Authentication Flow

```
Client                          Server
  │                               │
  │  POST /api/auth/login         │
  │──────────────────────────────>│
  │                               │  Verify credentials (bcrypt)
  │  { accessToken } + cookie     │  Generate Access Token (15m)
  │<──────────────────────────────│  Generate Refresh Token (7d) → cookie
  │                               │
  │  GET /api/ai/free-model       │
  │  Authorization: Bearer <AT>   │
  │──────────────────────────────>│
  │                               │  protect middleware verifies AT
  │  { AI response }              │  restrictTo checks role
  │<──────────────────────────────│
  │                               │
  │  (Access Token expires)       │
  │                               │
  │  POST /api/auth/refresh       │
  │  (refreshToken cookie sent)   │
  │──────────────────────────────>│  Verify cookie RT against whitelist
  │  { new accessToken }          │  Issue new Access Token
  │<──────────────────────────────│
```

---

## Error Responses

| Code | Meaning |
|------|---------|
| 400 | Bad request (missing fields) |
| 401 | Unauthorized (no token, expired, invalid) |
| 403 | Forbidden (insufficient role) |
| 404 | Route not found |
| 409 | Conflict (duplicate email) |
| 500 | Internal server error |

---

## Security Notes

- Passwords hashed with **bcrypt** (10 salt rounds) — never stored in plaintext
- Refresh tokens stored in a **server-side whitelist** — can be revoked instantly
- Refresh tokens sent via **httpOnly + sameSite=strict cookies** — immune to XSS
- All secrets in **.env** — never hardcoded
- JWT payload contains **no sensitive data** (no passwords)
- Access token kept **short-lived (15m)** to limit exposure window
