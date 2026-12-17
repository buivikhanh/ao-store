# AP Backend - Setup Instructions

## 📦 Installation

```bash
cd ap-backend
npm install
```

## 🔧 Configuration

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update `.env` with your database credentials:
```
DATABASE_HOST=localhost
DATABASE_USER=root
DATABASE_PASSWORD=your_password
DATABASE_NAME=ecommerce_db
JWT_SECRET=<at least 32 random characters, required in production>
ENCRYPTION_KEY=<64 hex characters (AES-256 key)>
APP_URL=http://localhost:5173
```

Generate the secrets with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 🚀 Development

```bash
npm run dev
```

Server will start on http://localhost:5000

## 📊 Database Setup

```bash
# Create database
mysql -u root -p
CREATE DATABASE ecommerce_db;

# Run migrations (tracked in the schema_migrations table, safe to re-run)
npm run migrate

# Seed categories, brands, products, service centers, promo codes and the
# admin / staff / technician accounts. Passwords are printed once (or set SEED_PASSWORD).
npm run seed
```

## 👥 Roles

| Role | Can do |
|------|--------|
| `customer` | Own cart, orders, warranties, repair requests, profile |
| `staff` | Create repairs for walk-in customers, view/update repair details, pending list |
| `technician` | Only repairs assigned to them: read decrypted contact data, update status/service |
| `admin` | Everything: products, service centers, orders, repairs (status, cost, assign), warranties |

Registration always creates a `customer`; other roles are created by the seed script or directly in the database.

## 🔌 API conventions

- Success: `{ "success": true, "data": ..., "pagination"?: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "code": "...", "message": "...", "details"?: [{ field, message }] }`
- Auth: `Authorization: Bearer <token>` (JWT, bound to a server-side session that can be revoked)
- Entities are returned in `snake_case` (as stored), user objects in `camelCase`.
- Validation uses Joi; unknown body fields are dropped.

Endpoints are implemented for: auth, user, products/categories/brands, cart, orders, shipping/promo/payments,
repairs (+ timeline, service hire, privacy audit), repair-services catalog, warranties (+ claims) and service centers.

> Payments: card and e-wallet payments are marked paid immediately because no payment gateway is integrated
> (card numbers are never accepted or stored). COD and bank transfer stay `pending` until an admin confirms.

## 🧪 Testing

```bash
# Run tests (SQL layer is mocked, no database needed)
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

## 🔍 Linting

```bash
# Check code quality
npm run lint

# Auto-fix issues
npm run lint:fix

# Format code
npm run format
```

## 📚 Project Structure

```
src/
├── config/          # Configuration files
├── controllers/     # Request handlers
├── routes/          # API routes
├── models/          # Database models
├── services/        # Business logic
├── middleware/      # Express middleware
├── utils/           # Utility functions
└── server.js        # Entry point

database/
├── migrations/      # Database migrations
└── seeds/           # Sample data

tests/
├── unit/            # Unit tests
└── integration/     # Integration tests
```

## 🔐 Security

- Passwords are hashed with bcrypt
- JWT tokens for authentication, tied to revocable sessions
- Role-based access control (customer / staff / technician / admin)
- AES-256-GCM encryption for repair contact data, with a `privacy_logs` audit trail for every staff-side access
- SQL parameterized queries, Joi validation, helmet security headers, rate limiting
- CORS configuration for frontend

## 📝 API Documentation

See backend.instructions.md for complete API documentation.

## 🛠️ Dependencies (LTS)

**Production:**
- express: ^4.18.2 (LTS)
- mysql2: ^3.6.0 (LTS)
- dotenv: ^16.3.0
- jsonwebtoken: ^9.1.0 (LTS)
- bcrypt: ^5.1.0
- joi: ^17.11.0

**Development:**
- jest: ^29.7.0 (LTS)
- supertest: ^6.3.0
- eslint: ^8.55.0 (LTS)
- prettier: ^3.1.0
- nodemon: ^3.0.0

**Node.js Requirement:** >=18.0.0 (LTS)

## 📞 Support

For issues or questions, refer to:
- Backend Guidelines: `backend.instructions.md`
- Code Comments: Check inline comments
- API Docs: See endpoints documentation

---

**Version:** 2.1 | **Last Updated:** 2026-12-08
