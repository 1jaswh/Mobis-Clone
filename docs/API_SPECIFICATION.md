# API Specification

## Overview

This document describes the REST API endpoints for the MicroFinance Platform. All endpoints follow RESTful conventions and return JSON responses.

## Base URL

- **Development**: `http://localhost:3000/api/v1`
- **Production**: `https://api.yourdomain.com/api/v1`

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Token Endpoints

#### POST /auth/login
Authenticate user and receive access token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 900,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "role": "TELLER",
    "branch_id": "uuid"
  }
}
```

#### POST /auth/refresh
Refresh access token using refresh token.

**Request Body:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### POST /auth/logout
Invalidate current tokens.

#### POST /auth/forgot-password
Request password reset email.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

#### POST /auth/reset-password
Reset password using token from email.

**Request Body:**
```json
{
  "token": "reset_token_from_email",
  "password": "new_password123"
}
```

## Members

### GET /members
List all members with pagination and filtering.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)
- `search` (string): Search by name, member_number, phone
- `branch_id` (uuid): Filter by branch
- `status` (enum): Filter by status (ACTIVE, INACTIVE, SUSPENDED)

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "member_number": "MEM001",
      "first_name": "John",
      "last_name": "Doe",
      "phone": "+256700000000",
      "email": "john@example.com",
      "status": "ACTIVE",
      "branch": {
        "id": "uuid",
        "name": "Main Branch"
      },
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "total_pages": 5
  }
}
```

### POST /members
Create new member.

**Request Body:**
```json
{
  "first_name": "John",
  "middle_name": "Paul",
  "last_name": "Doe",
  "date_of_birth": "1990-01-01",
  "gender": "MALE",
  "national_id": "CM123456789",
  "phone": "+256700000000",
  "email": "john@example.com",
  "address": "123 Main St",
  "city": "Kampala",
  "country": "Uganda",
  "occupation": "Teacher",
  "employer": "ABC School",
  "monthly_income": 1000000,
  "marital_status": "MARRIED",
  "next_of_kin_name": "Jane Doe",
  "next_of_kin_phone": "+256700000001",
  "next_of_kin_relationship": "Spouse",
  "branch_id": "uuid"
}
```

### GET /members/:id
Get member details.

### PUT /members/:id
Update member information.

### DELETE /members/:id
Soft delete member (set status to INACTIVE).

### POST /members/:id/documents
Upload member document.

**Request:** Multipart form data
- `document_type`: NATIONAL_ID, PASSPORT, etc.
- `file`: Document file

### GET /members/:id/accounts
Get member's accounts.

### GET /members/:id/loans
Get member's loans.

### GET /members/:id/transactions
Get member's transaction history.

## Groups

### GET /groups
List all groups.

### POST /groups
Create new group.

**Request Body:**
```json
{
  "name": "Solidarity Group A",
  "description": "Women's savings group",
  "formation_date": "2024-01-01",
  "meeting_day": "Monday",
  "meeting_time": "14:00",
  "meeting_location": "Community Center",
  "branch_id": "uuid"
}
```

### GET /groups/:id
Get group details.

### PUT /groups/:id
Update group information.

### POST /groups/:id/members
Add member to group.

**Request Body:**
```json
{
  "member_id": "uuid",
  "role": "MEMBER"
}
```

### DELETE /groups/:id/members/:member_id
Remove member from group.

### GET /groups/:id/accounts
Get group accounts.

### GET /groups/:id/loans
Get group loans.

## Accounts

### GET /accounts
List all accounts.

**Query Parameters:**
- `member_id` (uuid): Filter by member
- `group_id` (uuid): Filter by group
- `branch_id` (uuid): Filter by branch
- `account_type` (enum): Filter by type
- `status` (enum): Filter by status

### POST /accounts
Create new account.

**Request Body:**
```json
{
  "member_id": "uuid",
  "product_id": "uuid",
  "currency_id": "uuid",
  "branch_id": "uuid",
  "account_type": "SAVINGS",
  "minimum_balance": 10000
}
```

### GET /accounts/:id
Get account details.

### PUT /accounts/:id
Update account information.

### GET /accounts/:id/transactions
Get account transaction history.

### GET /accounts/:id/statement
Generate account statement.

**Query Parameters:**
- `start_date` (date): Statement start date
- `end_date` (date): Statement end date
- `format` (enum): PDF, CSV, XLSX

## Transactions

### GET /transactions
List all transactions.

**Query Parameters:**
- `account_id` (uuid): Filter by account
- `member_id` (uuid): Filter by member
- `branch_id` (uuid): Filter by branch
- `transaction_type` (enum): Filter by type
- `start_date` (date): Filter from date
- `end_date` (date): Filter to date
- `status` (enum): Filter by status

### POST /transactions/deposit
Process deposit transaction.

**Request Body:**
```json
{
  "account_id": "uuid",
  "amount": 100000,
  "currency_id": "uuid",
  "payment_method": "CASH",
  "description": "Cash deposit",
  "reference_number": "REF123"
}
```

### POST /transactions/withdrawal
Process withdrawal transaction.

**Request Body:**
```json
{
  "account_id": "uuid",
  "amount": 50000,
  "currency_id": "uuid",
  "payment_method": "CASH",
  "description": "Cash withdrawal"
}
```

### POST /transactions/transfer
Process account transfer.

**Request Body:**
```json
{
  "from_account_id": "uuid",
  "to_account_id": "uuid",
  "amount": 25000,
  "currency_id": "uuid",
  "description": "Transfer to savings"
}
```

### GET /transactions/:id
Get transaction details.

### POST /transactions/:id/reverse
Reverse a transaction.

**Request Body:**
```json
{
  "reason": "Customer request"
}
```

## Loans

### GET /loans
List all loans.

**Query Parameters:**
- `member_id` (uuid): Filter by member
- `group_id` (uuid): Filter by group
- `branch_id` (uuid): Filter by branch
- `status` (enum): Filter by status
- `product_id` (uuid): Filter by product

### POST /loans
Create loan application.

**Request Body:**
```json
{
  "member_id": "uuid",
  "product_id": "uuid",
  "currency_id": "uuid",
  "branch_id": "uuid",
  "principal_amount": 5000000,
  "interest_rate": 15,
  "term_months": 12,
  "purpose": "Business expansion",
  "collateral": [
    {
      "collateral_type": "VEHICLE",
      "description": "Toyota Corolla 2015",
      "estimated_value": 8000000
    }
  ],
  "guarantors": [
    {
      "member_id": "uuid",
      "guaranteed_amount": 2500000
    }
  ]
}
```

### GET /loans/:id
Get loan details including schedule.

### PUT /loans/:id
Update loan application (only in DRAFT status).

### POST /loans/:id/submit
Submit loan application for review.

### POST /loans/:id/review
Assign loan for review.

**Request Body:**
```json
{
  "reviewer_id": "uuid",
  "notes": "Assigned for credit assessment"
}
```

### POST /loans/:id/approve
Approve loan application.

**Request Body:**
```json
{
  "approved_amount": 5000000,
  "approved_term": 12,
  "approved_rate": 15,
  "conditions": "Provide updated bank statements",
  "notes": "Approved with conditions"
}
```

### POST /loans/:id/reject
Reject loan application.

**Request Body:**
```json
{
  "reason": "Insufficient income",
  "notes": "Monthly income below minimum requirement"
}
```

### POST /loans/:id/disburse
Disburse approved loan.

**Request Body:**
```json
{
  "disbursement_account_id": "uuid",
  "disbursement_method": "MOBILE_MONEY",
  "payment_provider_id": "uuid",
  "notes": "Disbursed via MTN Mobile Money"
}
```

### POST /loans/:id/repayment
Record loan repayment.

**Request Body:**
```json
{
  "amount": 500000,
  "payment_date": "2024-01-15",
  "payment_method": "MOBILE_MONEY",
  "payment_provider_id": "uuid",
  "external_reference": "MM123456789"
}
```

### GET /loans/:id/schedule
Get loan repayment schedule.

### POST /loans/:id/restructure
Restructure loan terms.

**Request Body:**
```json
{
  "new_term_months": 18,
  "new_interest_rate": 12,
  "reason": "Financial hardship"
}
```

### POST /loans/:id/writeoff
Write off defaulted loan.

**Request Body:**
```json
{
  "writeoff_amount": 1000000,
  "reason": "Uncollectible after 180 days",
  "approval_reference": "WO-2024-001"
}
```

## Products

### GET /products
List all products.

**Query Parameters:**
- `product_type` (enum): LOAN, SAVINGS, FIXED_DEPOSIT
- `is_active` (boolean): Filter active products

### POST /products
Create new product.

**Request Body:**
```json
{
  "code": "PROD001",
  "name": "Personal Loan",
  "product_type": "LOAN",
  "description": "Short-term personal loan",
  "currency_id": "uuid",
  "min_amount": 100000,
  "max_amount": 10000000,
  "interest_rate": 15,
  "interest_method": "DECLINING_BALANCE",
  "min_term_months": 3,
  "max_term_months": 24,
  "processing_fee_percent": 2,
  "penalty_rate": 5,
  "grace_period_days": 7,
  "requires_collateral": false,
  "requires_guarantor": true,
  "min_guarantors": 1
}
```

### GET /products/:id
Get product details.

### PUT /products/:id
Update product.

### DELETE /products/:id
Deactivate product.

## Branches

### GET /branches
List all branches.

### POST /branches
Create new branch.

**Request Body:**
```json
{
  "code": "BR001",
  "name": "Main Branch",
  "address": "123 Main Street, Kampala",
  "phone": "+256700000000",
  "email": "main@example.com",
  "latitude": 0.3476,
  "longitude": 32.5825
}
```

### GET /branches/:id
Get branch details.

### PUT /branches/:id
Update branch information.

### GET /branches/:id/stats
Get branch statistics.

**Response:**
```json
{
  "total_members": 500,
  "active_loans": 150,
  "total_deposits": 50000000,
  "total_loans_disbursed": 75000000,
  "outstanding_loans": 45000000,
  "portfolio_at_risk": 2500000,
  "par_percentage": 5.56
}
```

## Users

### GET /users
List all users.

### POST /users
Create new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+256700000000",
  "role": "TELLER",
  "branch_id": "uuid"
}
```

### GET /users/:id
Get user details.

### PUT /users/:id
Update user information.

### DELETE /users/:id
Deactivate user.

### PUT /users/:id/password
Change user password.

**Request Body:**
```json
{
  "current_password": "old_password",
  "new_password": "new_password123"
}
```

## Reports

### GET /reports/dashboard
Get dashboard KPIs.

**Response:**
```json
{
  "total_members": 1000,
  "active_members": 850,
  "total_accounts": 1200,
  "total_deposits": 100000000,
  "total_loans": 500,
  "active_loans": 350,
  "total_loans_disbursed": 250000000,
  "outstanding_loans": 150000000,
  "portfolio_at_risk_30": 7500000,
  "par_30_percentage": 5.0,
  "collection_rate": 95.5
}
```

### GET /reports/portfolio-at-risk
Generate Portfolio at Risk report.

**Query Parameters:**
- `branch_id` (uuid): Filter by branch
- `days` (number): PAR days (30, 60, 90)
- `start_date` (date): Report start date
- `end_date` (date): Report end date
- `format` (enum): JSON, CSV, XLSX, PDF

### GET /reports/loan-aging
Generate loan aging analysis.

**Query Parameters:**
- `branch_id` (uuid): Filter by branch
- `as_of_date` (date): Analysis date
- `format` (enum): JSON, CSV, XLSX, PDF

### GET /reports/branch-performance
Generate branch performance report.

**Query Parameters:**
- `branch_id` (uuid): Specific branch or all
- `start_date` (date): Report start date
- `end_date` (date): Report end date
- `format` (enum): JSON, CSV, XLSX, PDF

### GET /reports/collection-efficiency
Generate collection efficiency report.

**Query Parameters:**
- `branch_id` (uuid): Filter by branch
- `start_date` (date): Report start date
- `end_date` (date): Report end date
- `format` (enum): JSON, CSV, XLSX, PDF

### GET /reports/member-growth
Generate member growth report.

### GET /reports/savings-mobilization
Generate savings mobilization report.

### GET /reports/disbursements
Generate loan disbursement report.

### GET /reports/repayments
Generate loan repayment report.

## Bulk Operations

### POST /bulk/members/import
Import members from CSV.

**Request:** Multipart form data
- `file`: CSV file with member data

**Response:**
```json
{
  "total_rows": 100,
  "successful": 95,
  "failed": 5,
  "errors": [
    {
      "row": 10,
      "error": "Invalid phone number"
    }
  ]
}
```

### POST /bulk/transactions/import
Import transactions from CSV.

### GET /bulk/jobs/:id
Get bulk operation status.

## Mobile Money Integration

### POST /mobile-money/deposit
Initiate mobile money deposit.

**Request Body:**
```json
{
  "account_id": "uuid",
  "amount": 50000,
  "phone_number": "+256700000000",
  "provider": "MTN",
  "currency_id": "uuid"
}
```

**Response:**
```json
{
  "transaction_id": "uuid",
  "external_reference": "MM123456789",
  "status": "PENDING",
  "message": "Payment request sent to phone"
}
```

### POST /mobile-money/withdrawal
Initiate mobile money withdrawal.

### GET /mobile-money/status/:transaction_id
Check mobile money transaction status.

### POST /mobile-money/webhook
Webhook endpoint for mobile money callbacks (internal use).

## Audit Logs

### GET /audit-logs
List audit logs.

**Query Parameters:**
- `user_id` (uuid): Filter by user
- `entity_type` (string): Filter by entity type
- `entity_id` (uuid): Filter by entity
- `action` (string): Filter by action
- `start_date` (date): Filter from date
- `end_date` (date): Filter to date

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "user": {
        "id": "uuid",
        "email": "user@example.com",
        "name": "John Doe"
      },
      "action": "UPDATE",
      "entity_type": "Member",
      "entity_id": "uuid",
      "old_values": {"status": "INACTIVE"},
      "new_values": {"status": "ACTIVE"},
      "ip_address": "192.168.1.1",
      "created_at": "2024-01-01T10:00:00Z"
    }
  ],
  "meta": {
    "total": 1000,
    "page": 1,
    "limit": 20
  }
}
```

## Error Responses

All error responses follow this format:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### HTTP Status Codes

- `200 OK`: Successful request
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource conflict (e.g., duplicate)
- `422 Unprocessable Entity`: Validation error
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

## Rate Limiting

API requests are rate limited:
- **Authenticated users**: 100 requests per 15 minutes
- **Unauthenticated**: 20 requests per 15 minutes

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640000000
```

## Pagination

List endpoints support pagination:

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

**Response Meta:**
```json
{
  "meta": {
    "total": 1000,
    "page": 1,
    "limit": 20,
    "total_pages": 50
  }
}
```

## Filtering & Sorting

List endpoints support filtering and sorting:

**Query Parameters:**
- `sort`: Sort field (prefix with `-` for descending)
- `filter[field]`: Filter by field value

Example:
```
GET /members?sort=-created_at&filter[status]=ACTIVE&filter[branch_id]=uuid
```

## Webhooks

The system can send webhooks for important events:

### Webhook Events

- `loan.approved`: Loan application approved
- `loan.disbursed`: Loan disbursed
- `loan.repayment`: Loan repayment received
- `transaction.completed`: Transaction completed
- `member.created`: New member registered

### Webhook Payload

```json
{
  "event": "loan.approved",
  "timestamp": "2024-01-01T10:00:00Z",
  "data": {
    "loan_id": "uuid",
    "member_id": "uuid",
    "amount": 5000000
  }
}
```

## API Versioning

The API uses URL versioning:
- Current version: `/api/v1`
- Future versions: `/api/v2`, etc.

## OpenAPI/Swagger

Interactive API documentation available at:
- Development: `http://localhost:3000/api/docs`
- Production: `https://api.yourdomain.com/api/docs`

## SDK & Client Libraries

Official client libraries:
- JavaScript/TypeScript: Auto-generated from OpenAPI spec
- Python: Coming soon
- PHP: Coming soon

## Support

For API support:
- Email: api-support@yourdomain.com
- Documentation: https://docs.yourdomain.com
- Status Page: https://status.yourdomain.com