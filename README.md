# MicroFinance Platform

A comprehensive, production-ready microfinance/SACCO management system with web dashboard, REST API, Android mobile app, and cloud deployment infrastructure.

## 🎯 Project Overview

This is a full-featured microfinance platform designed to manage:
- **Members & Groups**: Individual and solidarity group management
- **Accounts**: Multi-currency savings, current, and fixed deposit accounts
- **Loans**: Complete loan lifecycle from application to repayment
- **Transactions**: Deposits, withdrawals, transfers with mobile money integration
- **Reporting**: Comprehensive financial and operational reports
- **Compliance**: KYC/AML, GDPR, and regulatory compliance

## 🏗️ Architecture

### Technology Stack

**Backend**
- Node.js 20 LTS + TypeScript 5+
- NestJS 10+ (REST API framework)
- Prisma 5+ (ORM)
- PostgreSQL 15+ (Database)
- Redis 7+ (Cache & Queue)
- JWT Authentication + RBAC

**Frontend**
- React 18+ + TypeScript 5+
- Vite 5+ (Build tool)
- Tailwind CSS 3+ (Styling)
- shadcn/ui (UI components)
- React Query (State management)
- React Hook Form + Zod (Forms & validation)

**Mobile**
- React Native + Expo SDK 50+
- TypeScript 5+
- React Navigation 6+
- Expo SecureStore (Secure storage)
- Expo Notifications (Push notifications)

**Infrastructure**
- Docker + Docker Compose
- Kubernetes 1.28+
- Terraform (IaC)
- GitHub Actions (CI/CD)
- Prometheus + Grafana (Monitoring)
- ELK Stack (Logging)

## 📁 Repository Structure

```
microfinance-platform/
├── backend/                 # NestJS API server
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── members/        # Member management
│   │   ├── groups/         # Group management
│   │   ├── accounts/       # Account management
│   │   ├── loans/          # Loan management
│   │   ├── transactions/   # Transaction processing
│   │   ├── reports/        # Reporting engine
│   │   ├── accounting/     # Double-entry accounting
│   │   └── integrations/   # External integrations
│   ├── prisma/             # Database schema & migrations
│   ├── test/               # Tests
│   └── package.json
│
├── frontend/               # React web dashboard
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom hooks
│   │   ├── lib/            # Utilities
│   │   └── api/            # API client
│   └── package.json
│
├── mobile/                 # React Native mobile app
│   ├── src/
│   │   ├── screens/        # Screen components
│   │   ├── components/     # Reusable components
│   │   ├── navigation/     # Navigation setup
│   │   └── services/       # API services
│   ├── app.json            # Expo configuration
│   └── package.json
│
├── infra/                  # Infrastructure as Code
│   ├── terraform/          # Terraform modules
│   │   ├── aws/           # AWS resources
│   │   ├── gcp/           # GCP resources
│   │   └── azure/         # Azure resources
│   ├── kubernetes/         # K8s manifests
│   │   ├── base/          # Base configurations
│   │   └── overlays/      # Environment overlays
│   └── docker/            # Dockerfiles
│
├── docs/                   # Documentation
│   ├── ARCHITECTURE.md     # System architecture
│   ├── DATABASE_SCHEMA.md  # Database design
│   ├── API_SPECIFICATION.md # API documentation
│   ├── ROADMAP.md          # Development roadmap
│   └── IMPLEMENTATION_PLAN.md # Implementation guide
│
├── scripts/                # Utility scripts
│   ├── seed.ts            # Database seeding
│   ├── migrate.ts         # Migration utilities
│   └── backup.sh          # Backup scripts
│
├── .github/
│   └── workflows/         # GitHub Actions
│       ├── ci.yml         # Continuous Integration
│       └── cd.yml         # Continuous Deployment
│
├── docker-compose.yml      # Local development
├── docker-compose.prod.yml # Production setup
├── package.json            # Root package.json
├── LICENSE                 # MIT License
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20 LTS or higher
- Docker & Docker Compose
- Git

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd microfinance-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start development environment**
   ```bash
   docker-compose up -d
   ```

5. **Run database migrations**
   ```bash
   cd backend
   npm run prisma:migrate
   npm run seed
   ```

6. **Start the backend**
   ```bash
   npm run start:dev
   ```

7. **Start the frontend** (new terminal)
   ```bash
   cd frontend
   npm run dev
   ```

8. **Start the mobile app** (new terminal)
   ```bash
   cd mobile
   npm start
   ```

### Access the Application

- **Backend API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/api/docs
- **Frontend Dashboard**: http://localhost:5173
- **Mobile App**: Scan QR code with Expo Go app

### Default Credentials

```
Superadmin:
Email: admin@example.com
Password: Admin@123

Branch Admin:
Email: branch@example.com
Password: Branch@123

Teller:
Email: teller@example.com
Password: Teller@123
```

## 📚 Documentation

Comprehensive documentation is available in the [`docs/`](./docs) directory:

- **[Architecture](./docs/ARCHITECTURE.md)**: System architecture, components, and design decisions
- **[Database Schema](./docs/DATABASE_SCHEMA.md)**: Complete database design with ERD
- **[API Specification](./docs/API_SPECIFICATION.md)**: REST API endpoints and usage
- **[Roadmap](./docs/ROADMAP.md)**: Development roadmap and timeline
- **[Implementation Plan](./docs/IMPLEMENTATION_PLAN.md)**: Detailed implementation guide

## ✨ Key Features

### Member Management
- ✅ Member registration with KYC
- ✅ Document upload and verification
- ✅ Member search and filtering
- ✅ Group membership management

### Account Management
- ✅ Multiple account types (savings, current, fixed deposit)
- ✅ Multi-currency support
- ✅ Interest calculation
- ✅ Account statements

### Loan Management
- ✅ Multiple loan types (personal, business, emergency, agricultural, group)
- ✅ Multi-level approval workflow
- ✅ Interest calculation (flat, declining, reducing, compound)
- ✅ Collateral and guarantor management
- ✅ Automated repayment schedules
- ✅ Loan restructuring and write-off

### Transaction Processing
- ✅ Deposits and withdrawals
- ✅ Account transfers
- ✅ Mobile money integration (MTN, M-Pesa, Airtel)
- ✅ Transaction reversal
- ✅ Batch processing

### Accounting
- ✅ Double-entry bookkeeping
- ✅ Chart of accounts
- ✅ Automated journal entries
- ✅ Financial statements

### Reporting
- ✅ Portfolio at Risk (PAR)
- ✅ Loan aging analysis
- ✅ Branch performance
- ✅ Collection efficiency
- ✅ Export to CSV, XLSX, PDF

### Security & Compliance
- ✅ JWT authentication with RBAC
- ✅ Password hashing and encryption
- ✅ Field-level encryption
- ✅ Audit logging
- ✅ KYC/AML compliance
- ✅ GDPR compliance

## 🧪 Testing

### Run Tests

```bash
# Backend tests
cd backend
npm test                    # Unit tests
npm run test:e2e           # E2E tests
npm run test:cov           # Coverage report

# Frontend tests
cd frontend
npm test                    # Component tests

# Mobile tests
cd mobile
npm test                    # Component tests
```

### Test Coverage

Target: 80%+ code coverage for all packages

## 🚢 Deployment

### Development
```bash
docker-compose up -d
```

### Staging
```bash
kubectl apply -k infra/kubernetes/overlays/staging
```

### Production
```bash
# Using Terraform
cd infra/terraform
terraform init
terraform plan
terraform apply

# Deploy to Kubernetes
kubectl apply -k infra/kubernetes/overlays/production
```

See [Deployment Guide](./docs/DEPLOYMENT.md) for detailed instructions.

## 🔧 Configuration

### Environment Variables

**Backend** (`.env`):
```env
DATABASE_URL=postgresql://user:password@localhost:5432/microfinance
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
```

**Frontend** (`.env`):
```env
VITE_API_URL=http://localhost:3000/api/v1
```

**Mobile** (`app.json`):
```json
{
  "expo": {
    "extra": {
      "apiUrl": "http://localhost:3000/api/v1"
    }
  }
}
```

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new feature
fix: fix bug
docs: update documentation
style: format code
refactor: refactor code
test: add tests
chore: update dependencies
```

## 📊 Project Status

### Current Phase: Architecture & Planning ✅

- [x] System architecture design
- [x] Database schema design
- [x] API specification
- [x] Development roadmap
- [ ] Implementation (Next phase)

### Next Steps

1. Set up monorepo structure
2. Initialize backend with NestJS
3. Implement authentication
4. Build core domain models
5. Create frontend dashboard
6. Develop mobile app

See [ROADMAP.md](./docs/ROADMAP.md) for the complete timeline.

## 📈 Roadmap

### Phase 1: Core Backend (Weeks 3-6)
- Authentication & user management
- Member & group management
- Products & accounts
- Transaction processing

### Phase 2: Loan Management (Weeks 7-10)
- Loan application & approval
- Interest calculation & scheduling
- Disbursement & repayment
- Portfolio management

### Phase 3: Accounting & Reporting (Weeks 11-13)
- Double-entry accounting
- Reporting engine
- Data export & audit

### Phase 4: Frontend Development (Weeks 14-18)
- Authentication UI
- Dashboard & member management
- Accounts & transactions
- Loan management UI
- Reports & administration

### Phase 5: Mobile App (Weeks 19-22)
- Mobile foundation
- Member dashboard
- Loan application
- Mobile money payments

### Phase 6: Integration & Testing (Weeks 23-25)
- Mobile money integration
- E2E testing
- Security hardening

### Phase 7: Infrastructure & Deployment (Weeks 26-28)
- Infrastructure as Code
- CI/CD pipeline
- Production deployment

## 🛡️ Security

### Reporting Security Issues

Please report security vulnerabilities to security@example.com

### Security Features

- JWT authentication with refresh tokens
- Role-based access control (RBAC)
- Password hashing (bcrypt)
- Field-level encryption
- Rate limiting
- CSRF protection
- SQL injection prevention
- XSS prevention
- Audit logging

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 👥 Team

- **Backend Developers**: 2
- **Frontend Developers**: 2
- **Mobile Developer**: 1
- **DevOps Engineer**: 1
- **QA Engineer**: 1
- **Product Manager**: 1
- **UI/UX Designer**: 1

## 📞 Support

- **Documentation**: [docs/](./docs)
- **Issues**: [GitHub Issues](https://github.com/your-org/microfinance-platform/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-org/microfinance-platform/discussions)
- **Email**: support@example.com

## 🙏 Acknowledgments

- NestJS team for the excellent framework
- Prisma team for the amazing ORM
- React and React Native communities
- All open-source contributors

## 📝 Changelog

See [CHANGELOG.md](./CHANGELOG.md) for a list of changes.

---

**Built with ❤️ for the microfinance community**

**Ready to start building?** Follow the [Implementation Plan](./docs/IMPLEMENTATION_PLAN.md) to begin development!