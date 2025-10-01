# Contributing to MicroFinance Uganda Platform

Thank you for your interest in contributing to the MicroFinance Uganda Platform! This document provides guidelines and instructions for contributing.

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Getting Started](#getting-started)
3. [Development Workflow](#development-workflow)
4. [Coding Standards](#coding-standards)
5. [Commit Guidelines](#commit-guidelines)
6. [Pull Request Process](#pull-request-process)
7. [Testing Requirements](#testing-requirements)
8. [Documentation](#documentation)

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors, regardless of background or identity.

### Expected Behavior

- Be respectful and considerate
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Respect differing viewpoints and experiences

### Unacceptable Behavior

- Harassment, discrimination, or offensive comments
- Personal attacks or trolling
- Publishing others' private information
- Any conduct that would be inappropriate in a professional setting

## Getting Started

### Prerequisites

- Node.js 20 LTS or higher
- Docker and Docker Compose
- Git
- A code editor (VS Code recommended)

### Initial Setup

1. **Fork the repository**
   ```bash
   # Click the "Fork" button on GitHub
   ```

2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/microfinance-uganda.git
   cd microfinance-uganda
   ```

3. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/original-org/microfinance-uganda.git
   ```

4. **Install dependencies**
   ```bash
   npm install
   ```

5. **Start development environment**
   ```bash
   docker-compose up -d
   ```

6. **Run database migrations**
   ```bash
   cd backend
   npm run prisma:migrate
   npm run seed
   ```

7. **Start development servers**
   ```bash
   # Terminal 1: Backend
   npm run dev:backend

   # Terminal 2: Frontend
   npm run dev:frontend

   # Terminal 3: Mobile (optional)
   npm run dev:mobile
   ```

## Development Workflow

### Branch Strategy

We use Git Flow:

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/*` - New features
- `bugfix/*` - Bug fixes
- `hotfix/*` - Critical production fixes
- `release/*` - Release preparation

### Creating a Feature Branch

```bash
# Update develop branch
git checkout develop
git pull upstream develop

# Create feature branch
git checkout -b feature/your-feature-name

# Make your changes
# ...

# Commit your changes
git add .
git commit -m "feat: add your feature description"

# Push to your fork
git push origin feature/your-feature-name
```

### Keeping Your Branch Updated

```bash
# Fetch upstream changes
git fetch upstream

# Rebase on develop
git rebase upstream/develop

# Resolve conflicts if any
# ...

# Force push to your fork
git push origin feature/your-feature-name --force-with-lease
```

## Coding Standards

### TypeScript

- Use TypeScript strict mode
- Avoid `any` type (use `unknown` if necessary)
- Define interfaces for all data structures
- Use meaningful variable and function names

### Code Style

We use ESLint and Prettier for code formatting:

```bash
# Check formatting
npm run format:check

# Fix formatting
npm run format

# Run linter
npm run lint
```

### File Organization

```
backend/src/
├── modules/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.module.ts
│   │   ├── dto/
│   │   ├── guards/
│   │   └── strategies/
│   └── members/
│       ├── members.controller.ts
│       ├── members.service.ts
│       ├── members.module.ts
│       ├── dto/
│       └── entities/
├── common/
│   ├── decorators/
│   ├── filters/
│   ├── guards/
│   ├── interceptors/
│   └── pipes/
└── config/
```

### Naming Conventions

- **Files**: kebab-case (`user-profile.service.ts`)
- **Classes**: PascalCase (`UserProfileService`)
- **Interfaces**: PascalCase with 'I' prefix (`IUserProfile`)
- **Functions**: camelCase (`getUserProfile`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_LOGIN_ATTEMPTS`)
- **Enums**: PascalCase (`UserRole`)

### Comments

- Use JSDoc for public APIs
- Explain "why" not "what"
- Keep comments up-to-date
- Remove commented-out code

Example:
```typescript
/**
 * Calculates loan interest using declining balance method
 * 
 * @param principal - Loan principal amount in UGX
 * @param rate - Annual interest rate as percentage
 * @param term - Loan term in months
 * @returns Monthly payment amount in UGX
 */
export function calculateDecliningBalance(
  principal: number,
  rate: number,
  term: number
): number {
  // Implementation
}
```

## Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `ci`: CI/CD changes
- `build`: Build system changes

### Examples

```bash
# Feature
git commit -m "feat(loans): add declining balance interest calculation"

# Bug fix
git commit -m "fix(auth): resolve JWT token expiration issue"

# Documentation
git commit -m "docs(api): update loan endpoints documentation"

# Breaking change
git commit -m "feat(api)!: change loan status enum values

BREAKING CHANGE: Loan status values have changed from snake_case to UPPER_CASE"
```

### Commit Message Rules

- Use present tense ("add feature" not "added feature")
- Use imperative mood ("move cursor to..." not "moves cursor to...")
- First line should be 50 characters or less
- Reference issues and pull requests when applicable
- Separate subject from body with a blank line

## Pull Request Process

### Before Submitting

1. **Update your branch**
   ```bash
   git fetch upstream
   git rebase upstream/develop
   ```

2. **Run tests**
   ```bash
   npm test
   ```

3. **Run linter**
   ```bash
   npm run lint
   ```

4. **Check formatting**
   ```bash
   npm run format:check
   ```

5. **Build the project**
   ```bash
   npm run build
   ```

### Creating a Pull Request

1. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create PR on GitHub**
   - Go to the original repository
   - Click "New Pull Request"
   - Select your fork and branch
   - Fill in the PR template

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issues
Closes #123

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots here

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
- [ ] Tests pass locally
- [ ] Dependent changes merged
```

### Review Process

1. At least one approval required
2. All CI checks must pass
3. No merge conflicts
4. Code coverage maintained or improved
5. Documentation updated if needed

### After Approval

1. Squash commits if requested
2. Rebase on latest develop
3. Maintainer will merge

## Testing Requirements

### Unit Tests

- Write tests for all business logic
- Aim for 80%+ code coverage
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)

Example:
```typescript
describe('LoanService', () => {
  describe('calculateInterest', () => {
    it('should calculate declining balance interest correctly', () => {
      // Arrange
      const principal = 1000000; // UGX
      const rate = 15; // %
      const term = 12; // months

      // Act
      const result = loanService.calculateInterest(principal, rate, term);

      // Assert
      expect(result).toBeCloseTo(87500, 2);
    });
  });
});
```

### Integration Tests

- Test API endpoints
- Test database operations
- Test external integrations (with mocks)

### E2E Tests

- Test critical user flows
- Test mobile money integration
- Test loan application to disbursement

### Running Tests

```bash
# All tests
npm test

# Watch mode
npm test -- --watch

# Coverage
npm test -- --coverage

# Specific file
npm test -- members.service.spec.ts
```

## Documentation

### Code Documentation

- Use JSDoc for public APIs
- Document complex algorithms
- Explain business logic
- Add examples for utilities

### API Documentation

- Update OpenAPI/Swagger specs
- Document request/response schemas
- Provide example requests
- Document error responses

### User Documentation

- Update README if needed
- Add setup instructions
- Document configuration options
- Provide troubleshooting guides

## Ugandan Context Guidelines

When contributing features specific to Uganda:

### Mobile Money Integration

- Support MTN Mobile Money Uganda
- Support Airtel Money Uganda
- Use Ugandan phone number format (+256)
- Handle UGX currency properly

### Currency Formatting

```typescript
// Correct
const amount = 1000000; // UGX
const formatted = new Intl.NumberFormat('en-UG', {
  style: 'currency',
  currency: 'UGX',
  minimumFractionDigits: 0
}).format(amount);
// Output: "UGX 1,000,000"

// Incorrect
const formatted = `UGX ${amount}`; // No formatting
```

### Date/Time

- Use East Africa Time (EAT, UTC+3)
- Format dates as DD/MM/YYYY for display
- Store dates in UTC in database

### Regulatory Compliance

- Follow Bank of Uganda guidelines
- Implement KYC requirements
- Maintain audit trails
- Ensure data privacy

## Getting Help

- **Documentation**: Check `/docs` folder
- **Issues**: Search existing issues on GitHub
- **Discussions**: Use GitHub Discussions
- **Email**: dev@example.com

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- Release notes
- Project website

Thank you for contributing to MicroFinance Uganda Platform! 🇺🇬