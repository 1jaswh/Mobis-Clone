# MicroFinance Uganda - Backend API

NestJS-based REST API for the MicroFinance Uganda Platform.

## Tech Stack

- **Framework**: NestJS 10+
- **Language**: TypeScript 5+ (strict mode)
- **ORM**: Prisma 5+
- **Database**: PostgreSQL 15+
- **Cache/Queue**: Redis 7+
- **Authentication**: JWT + Passport
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest + SuperTest

## Project Structure

```
backend/
├── src/
│   ├── modules/              # Feature modules
│   │   ├── auth/            # Authentication & authorization
│   │   ├── users/           # User management
│   │   ├── branches/        # Branch management
│   │   ├── members/         # Member management
│   │   ├── groups/          # Group management
│   │   ├── accounts/        # Account management
│   │   ├── transactions/    # Transaction processing
│   │   ├── loans/           # Loan management
│   │   ├── products/        # Product configuration
│   │   ├── reports/         # Reporting & analytics
│   │   ├── mobile-money/    # Mobile money integration
│   │   ├── sms/             # SMS notifications
│   │   └── audit/           # Audit logging
│   ├── common/              # Shared code
│   │   ├── services/        # Shared services
│   │   ├── decorators/      # Custom decorators
│   │   ├── guards/          # Auth guards
│   │   ├── interceptors/    # Interceptors
│   │   ├── filters/         # Exception filters
│   │   └── pipes/           # Validation pipes
│   ├── config/              # Configuration
│   │   ├── app.config.ts
│   │   ├── database.config.ts
│   │   ├── jwt.config.ts
│   │   └── redis.config.ts
│   ├── app.module.ts        # Root module
│   ├── app.controller.ts    # Root controller
│   ├── app.service.ts       # Root service
│   └── main.ts              # Application entry point
├── prisma/
│   ├── schema.prisma        # Database schema
│   ├── migrations/          # Database migrations
│   └── seed.ts              # Database seeding
├── test/                    # E2E tests
├── package.json
├── tsconfig.json
├── nest-cli.json
└── .env.example
```

## Getting Started

### Prerequisites

- Node.js 20 LTS or higher
- Docker and Docker Compose
- PostgreSQL 15+ (or use Docker)
- Redis 7+ (or use Docker)

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database with Ugandan demo data
npm run seed

# Open Prisma Studio (database GUI)
npm run prisma:studio
```

### Running the Application

```bash
# Development mode (with hot reload)
npm run start:dev

# Production mode
npm run build
npm run start:prod

# Debug mode
npm run start:debug
```

### Testing

```bash
# Unit tests
npm test

# Watch mode
npm run test:watch

# Test coverage
npm run test:cov

# E2E tests
npm run test:e2e
```

## API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:3000/api/docs
- **OpenAPI JSON**: http://localhost:3000/api/docs-json

## Environment Variables

See [`.env.example`](./.env.example) for all available configuration options.

### Key Variables

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/microfinance_uganda

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m

# Uganda Configuration
DEFAULT_CURRENCY=UGX
DEFAULT_TIMEZONE=Africa/Kampala
DEFAULT_LOCALE=en-UG

# Mobile Money
MTN_MOMO_API_KEY=your-mtn-api-key
AIRTEL_MONEY_CLIENT_ID=your-airtel-client-id
```

## Ugandan-Specific Features

### Mobile Money Integration

**MTN Mobile Money Uganda:**
- Collection API (request payment)
- Disbursement API (send money)
- Balance inquiry
- Transaction status

**Airtel Money Uganda:**
- Push payment
- Disburse funds
- Transaction status

### Currency

- Primary: **UGX** (Ugandan Shilling, 0 decimal places)
- Secondary: USD, EUR
- Exchange rate management
- Multi-currency transactions

### Phone Numbers

- Format: +256 (Uganda country code)
- Validation using libphonenumber-js
- Support for MTN (77, 78) and Airtel (70, 75) prefixes

### Geographic Structure

- Village
- Parish
- Sub-County
- District
- Region

### Business Hours

- Start: 08:00 EAT
- End: 17:00 EAT
- Days: Monday - Friday
- Timezone: Africa/Kampala (UTC+3)

## Database Schema

The database includes:
- **Users & Auth**: User, RefreshToken, PasswordResetToken
- **Organization**: Branch
- **Members**: Member, MemberDocument, Group, GroupMember
- **Products**: Currency, Product, ProductFee
- **Accounts**: Account
- **Loans**: Loan, LoanSchedule, LoanRepayment, Collateral, Guarantor
- **Transactions**: Transaction, PaymentProvider
- **Accounting**: ChartOfAccounts, JournalEntry
- **Audit**: AuditLog

See [`prisma/schema.prisma`](./prisma/schema.prisma) for complete schema.

## API Endpoints

### Authentication
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - Logout
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password` - Reset password

### Members
- `GET /api/v1/members` - List members
- `POST /api/v1/members` - Create member
- `GET /api/v1/members/:id` - Get member
- `PUT /api/v1/members/:id` - Update member
- `DELETE /api/v1/members/:id` - Delete member

### Loans
- `GET /api/v1/loans` - List loans
- `POST /api/v1/loans` - Create loan application
- `POST /api/v1/loans/:id/approve` - Approve loan
- `POST /api/v1/loans/:id/disburse` - Disburse loan
- `POST /api/v1/loans/:id/repayment` - Record repayment

### Mobile Money
- `POST /api/v1/mobile-money/deposit` - Mobile money deposit
- `POST /api/v1/mobile-money/withdrawal` - Mobile money withdrawal
- `GET /api/v1/mobile-money/status/:id` - Check transaction status

See [`docs/API_SPECIFICATION.md`](../docs/API_SPECIFICATION.md) for complete API documentation.

## Development

### Code Style

```bash
# Run linter
npm run lint

# Format code
npm run format
```

### Database Migrations

```bash
# Create new migration
npm run prisma:migrate

# Apply migrations
npm run prisma:migrate:deploy

# Reset database (development only)
npm run prisma:migrate:reset
```

### Debugging

```bash
# Start in debug mode
npm run start:debug

# Attach debugger in VS Code (F5)
```

## Deployment

See [`docs/DEPLOYMENT_GUIDE.md`](../docs/DEPLOYMENT_GUIDE.md) for deployment instructions.

### Docker

```bash
# Build image
docker build -t microfinance-backend .

# Run container
docker run -p 3000:3000 microfinance-backend
```

### Production Checklist

- [ ] Update environment variables
- [ ] Run database migrations
- [ ] Seed initial data
- [ ] Configure mobile money providers
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Test all endpoints
- [ ] Load testing
- [ ] Security audit

## Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Test connection
psql postgresql://postgres:postgres@localhost:5432/microfinance_uganda
```

### Prisma Issues

```bash
# Regenerate Prisma client
npm run prisma:generate

# Check migration status
npm run prisma:migrate:status
```

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# Kill process
kill -9 <PID>
```

## Support

- **Documentation**: [`../docs/`](../docs/)
- **Issues**: GitHub Issues
- **Email**: dev@microfinance-uganda.com

## License

MIT License - see [`../LICENSE`](../LICENSE)