# SoftLend Credit Profile & Loan Offer Management System

Production-ready FinTech backend for managing customers, credit profiles, credit gaps, loan offers, and EMI calculations.

Live Link : https://softlend-api-production.up.railway.app

## Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js (>= 18) |
| Framework | Express.js |
| Database | MySQL |
| ORM | Sequelize |
| Validation | Joi |
| Authentication | JWT |
| Documentation | Swagger (OpenAPI 3.0) |
| Logging | Winston |
| Configuration | dotenv |
| Testing | Jest + Supertest |

## Features

- **Customer Management** — Full CRUD with mobile uniqueness and PAN validation
- **Credit Score Tracking** — Store CIBIL score and fetch timestamp
- **Credit Gap Analysis** — Identify gaps, track resolution, estimate score gains
- **Credit Profile** — Aggregated view with potential score calculation
- **Loan Offer Management** — Status workflow with score-based activation rules
- **EMI Calculator** — Standard amortization formula
- **Improvement Summary** — Prioritized credit improvement recommendations
- **JWT Authentication** — Secure API access
- **Request Logging** — Winston-based HTTP request logging
- **Swagger Docs** — Interactive API documentation
- **Global Error Handling** — Consistent error responses

## Project Structure

```
Softlend/
├── config/                 # Database, logger, Swagger configuration
├── migrations/             # Sequelize migrations + raw SQL
├── postman/                # Postman collection
├── src/
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Auth, validation, logging, error handling
│   ├── models/             # Sequelize models
│   ├── routes/             # API route definitions
│   ├── services/           # Business logic layer
│   ├── utils/              # Helpers (AppError, asyncHandler)
│   ├── validators/         # Joi validation schemas
│   ├── app.js              # Express app setup
│   └── server.js           # Server entry point
├── tests/                  # Jest unit & integration tests
├── .env.example
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js >= 18
- MySQL 8.0+

### Installation

```bash
# Clone and enter project
cd Softlend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MySQL credentials and JWT secret
```

### Database Setup

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE softlend_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run Sequelize migrations
npm run migrate

# Or apply raw SQL directly
mysql -u root -p softlend_db < migrations/sql/001_initial_schema.sql
```

### Running the Server

```bash
# Production
npm start

# Development (with nodemon)
npm run dev
```

Server starts at `http://localhost:3000`

### Running Tests

```bash
npm test
```

## API Documentation

Swagger UI is available at:

```
http://localhost:3000/api/v1/docs
```

Import the Postman collection from `postman/SoftLend_API.postman_collection.json`.

## Authentication

All endpoints except `/auth/login` and `/health` require a JWT Bearer token.

```bash
# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@softlend.com","password":"Admin@123"}'

# Use token in subsequent requests
curl http://localhost:3000/api/v1/customers \
  -H "Authorization: Bearer <your-token>"
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Obtain JWT token |

### Customers

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customers` | Create customer |
| GET | `/customers` | List customers (paginated) |
| GET | `/customers/:id` | Get customer by ID |
| PUT | `/customers/:id` | Update customer |
| DELETE | `/customers/:id` | Delete customer |

### Credit Score

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customers/:id/credit-score` | Update CIBIL score |

### Credit Gaps

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customers/:id/credit-gaps` | Create credit gap |
| GET | `/customers/:id/credit-gaps` | List customer gaps |
| PATCH | `/credit-gaps/:id/resolve` | Resolve a gap |

### Credit Profile

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/customers/:id/credit-profile` | Full credit profile |
| GET | `/customers/:id/improvement-summary` | Improvement recommendations |

### Loan Offers

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customers/:id/offers` | Create loan offer |
| GET | `/customers/:id/offers` | List customer offers |
| PATCH | `/offers/:id/status` | Update offer status |
| GET | `/offers/:id/emi` | Calculate EMI |

## Business Rules

### Customer Validation

- **Mobile**: Exactly 10 digits (`/^\d{10}$/`)
- **PAN**: Format `ABCDE1234F` (`/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/`)
- Duplicate mobile returns **409 Conflict**

### Credit Profile — Potential Score

```
potential_score = current_score + Σ(estimated_score_gain of open gaps)
```

Capped at 900.

### Offer Status Flow

```
pending → active → disbursed
```

- Offer can become **active** only when `customer.cibil_score >= offer.min_score_required`
- Invalid transitions return **400 Bad Request**

### EMI Formula

```
EMI = [P × r × (1+r)^n] / [(1+r)^n - 1]

Where:
  P = Principal (loan amount)
  r = Monthly interest rate (annual_rate / 12 / 100)
  n = Tenure in months
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `3000` |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_NAME` | Database name | `softlend_db` |
| `DB_USER` | Database user | `root` |
| `DB_PASSWORD` | Database password | — |
| `JWT_SECRET` | JWT signing secret | — |
| `JWT_EXPIRES_IN` | Token expiry | `24h` |
| `ADMIN_EMAIL` | Admin login email | `admin@softlend.com` |
| `ADMIN_PASSWORD` | Admin login password | `Admin@123` |
| `LOG_LEVEL` | Winston log level | `info` |

## Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "errors": ["Detailed validation errors"]
}
```

## License

MIT
