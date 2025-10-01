# Database Schema Design

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ AuditLog : creates
    User }o--|| Branch : "belongs to"
    User }o--|| Role : "has"
    
    Branch ||--o{ Member : manages
    Branch ||--o{ Account : manages
    Branch ||--o{ Loan : manages
    Branch ||--o{ Transaction : processes
    
    Member ||--o{ Account : owns
    Member ||--o{ Loan : applies
    Member ||--o{ MemberDocument : uploads
    Member }o--o{ Group : "member of"
    Member ||--o{ Guarantor : "guarantees for"
    Member ||--o{ Transaction : initiates
    
    Group ||--o{ GroupMember : contains
    Group ||--o{ Account : owns
    Group ||--o{ Loan : applies
    
    Account ||--o{ Transaction : records
    Account }o--|| Currency : denominated
    Account }o--|| Product : "based on"
    
    Loan ||--o{ LoanSchedule : generates
    Loan ||--o{ LoanRepayment : receives
    Loan ||--o{ Collateral : secured
    Loan ||--o{ Guarantor : guaranteed
    Loan }o--|| Product : "based on"
    Loan }o--|| Currency : denominated
    Loan }o--|| Member : "borrowed by"
    Loan }o--o| Group : "borrowed by"
    
    Transaction ||--o{ JournalEntry : creates
    Transaction }o--|| Currency : denominated
    Transaction }o--|| PaymentProvider : "processed via"
    
    Product ||--o{ ProductFee : includes
    Product }o--|| Currency : denominated
    
    ChartOfAccounts ||--o{ JournalEntry : categorizes
    
    User {
        uuid id PK
        string email UK
        string password_hash
        string first_name
        string last_name
        string phone
        enum role
        uuid branch_id FK
        boolean is_active
        datetime last_login
        datetime created_at
        datetime updated_at
    }
    
    Role {
        uuid id PK
        string name UK
        string description
        json permissions
        datetime created_at
        datetime updated_at
    }
    
    Branch {
        uuid id PK
        string code UK
        string name
        string address
        string phone
        string email
        decimal latitude
        decimal longitude
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    Member {
        uuid id PK
        string member_number UK
        string first_name
        string middle_name
        string last_name
        date date_of_birth
        enum gender
        string national_id UK
        string phone UK
        string email
        string address
        string city
        string country
        string postal_code
        string occupation
        string employer
        decimal monthly_income
        enum marital_status
        string next_of_kin_name
        string next_of_kin_phone
        string next_of_kin_relationship
        uuid branch_id FK
        enum status
        string photo_url
        datetime kyc_verified_at
        uuid kyc_verified_by FK
        datetime created_at
        datetime updated_at
    }
    
    MemberDocument {
        uuid id PK
        uuid member_id FK
        enum document_type
        string document_number
        string file_url
        date issue_date
        date expiry_date
        boolean is_verified
        uuid verified_by FK
        datetime verified_at
        datetime created_at
        datetime updated_at
    }
    
    Group {
        uuid id PK
        string group_number UK
        string name
        string description
        date formation_date
        string meeting_day
        string meeting_time
        string meeting_location
        uuid branch_id FK
        enum status
        datetime created_at
        datetime updated_at
    }
    
    GroupMember {
        uuid id PK
        uuid group_id FK
        uuid member_id FK
        enum role
        date joined_date
        date left_date
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    Currency {
        uuid id PK
        string code UK
        string name
        string symbol
        int decimal_places
        boolean is_active
        decimal exchange_rate
        datetime rate_updated_at
        datetime created_at
        datetime updated_at
    }
    
    Product {
        uuid id PK
        string code UK
        string name
        enum product_type
        string description
        uuid currency_id FK
        decimal min_amount
        decimal max_amount
        decimal interest_rate
        enum interest_method
        int min_term_months
        int max_term_months
        decimal processing_fee_percent
        decimal processing_fee_fixed
        decimal penalty_rate
        int grace_period_days
        boolean requires_collateral
        boolean requires_guarantor
        int min_guarantors
        boolean is_active
        json terms_conditions
        datetime created_at
        datetime updated_at
    }
    
    ProductFee {
        uuid id PK
        uuid product_id FK
        string name
        enum fee_type
        decimal amount
        decimal percentage
        enum charge_frequency
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    Account {
        uuid id PK
        string account_number UK
        uuid member_id FK
        uuid group_id FK
        uuid product_id FK
        uuid currency_id FK
        uuid branch_id FK
        enum account_type
        decimal balance
        decimal available_balance
        decimal minimum_balance
        decimal interest_rate
        enum status
        date opened_date
        date closed_date
        datetime last_transaction_at
        datetime created_at
        datetime updated_at
    }
    
    Loan {
        uuid id PK
        string loan_number UK
        uuid member_id FK
        uuid group_id FK
        uuid product_id FK
        uuid currency_id FK
        uuid branch_id FK
        decimal principal_amount
        decimal interest_rate
        enum interest_method
        int term_months
        decimal processing_fee
        decimal total_amount
        decimal outstanding_balance
        decimal outstanding_principal
        decimal outstanding_interest
        decimal outstanding_fees
        decimal outstanding_penalty
        enum status
        date application_date
        date approval_date
        uuid approved_by FK
        date disbursement_date
        uuid disbursed_by FK
        date first_payment_date
        date maturity_date
        string purpose
        string notes
        datetime created_at
        datetime updated_at
    }
    
    LoanSchedule {
        uuid id PK
        uuid loan_id FK
        int installment_number
        date due_date
        decimal principal_due
        decimal interest_due
        decimal fees_due
        decimal total_due
        decimal principal_paid
        decimal interest_paid
        decimal fees_paid
        decimal penalty_paid
        decimal total_paid
        decimal balance
        enum status
        date paid_date
        datetime created_at
        datetime updated_at
    }
    
    LoanRepayment {
        uuid id PK
        uuid loan_id FK
        uuid transaction_id FK
        decimal amount
        decimal principal_amount
        decimal interest_amount
        decimal fees_amount
        decimal penalty_amount
        date payment_date
        string receipt_number
        enum payment_method
        string notes
        datetime created_at
        datetime updated_at
    }
    
    Collateral {
        uuid id PK
        uuid loan_id FK
        enum collateral_type
        string description
        decimal estimated_value
        decimal forced_sale_value
        string location
        string registration_number
        string document_url
        date valuation_date
        uuid valued_by FK
        enum status
        date release_date
        datetime created_at
        datetime updated_at
    }
    
    Guarantor {
        uuid id PK
        uuid loan_id FK
        uuid member_id FK
        string name
        string national_id
        string phone
        string email
        string address
        string relationship
        decimal guaranteed_amount
        enum status
        date approval_date
        uuid approved_by FK
        string signature_url
        datetime created_at
        datetime updated_at
    }
    
    Transaction {
        uuid id PK
        string transaction_number UK
        uuid account_id FK
        uuid member_id FK
        uuid branch_id FK
        uuid currency_id FK
        enum transaction_type
        decimal amount
        decimal balance_before
        decimal balance_after
        string description
        string reference_number
        enum payment_method
        uuid payment_provider_id FK
        string external_reference
        uuid processed_by FK
        date transaction_date
        datetime processed_at
        enum status
        uuid reversed_by FK
        datetime reversed_at
        string reversal_reason
        datetime created_at
        datetime updated_at
    }
    
    PaymentProvider {
        uuid id PK
        string code UK
        string name
        enum provider_type
        json configuration
        boolean is_active
        boolean is_mock
        datetime created_at
        datetime updated_at
    }
    
    ChartOfAccounts {
        uuid id PK
        string account_code UK
        string account_name
        enum account_type
        uuid parent_id FK
        string description
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    JournalEntry {
        uuid id PK
        string entry_number UK
        uuid transaction_id FK
        uuid account_id FK
        enum entry_type
        decimal debit_amount
        decimal credit_amount
        string description
        date posting_date
        uuid posted_by FK
        datetime created_at
        datetime updated_at
    }
    
    AuditLog {
        uuid id PK
        uuid user_id FK
        string action
        string entity_type
        uuid entity_id
        json old_values
        json new_values
        string ip_address
        string user_agent
        datetime created_at
    }
```

## Table Definitions

### Users & Authentication

#### User
Stores system users (staff and admins).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User email |
| password_hash | VARCHAR(255) | NOT NULL | Bcrypt hashed password |
| first_name | VARCHAR(100) | NOT NULL | First name |
| last_name | VARCHAR(100) | NOT NULL | Last name |
| phone | VARCHAR(20) | | Phone number |
| role | ENUM | NOT NULL | SUPERADMIN, BRANCH_ADMIN, TELLER, FIELD_AGENT, MEMBER |
| branch_id | UUID | FK | Associated branch |
| is_active | BOOLEAN | DEFAULT true | Account status |
| last_login | TIMESTAMP | | Last login time |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_user_email` on email
- `idx_user_branch` on branch_id
- `idx_user_role` on role

#### Role
Stores role definitions and permissions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| name | VARCHAR(50) | UNIQUE, NOT NULL | Role name |
| description | TEXT | | Role description |
| permissions | JSONB | NOT NULL | Permission array |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

### Organization

#### Branch
Stores branch/office information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| code | VARCHAR(20) | UNIQUE, NOT NULL | Branch code |
| name | VARCHAR(200) | NOT NULL | Branch name |
| address | TEXT | | Physical address |
| phone | VARCHAR(20) | | Contact phone |
| email | VARCHAR(255) | | Contact email |
| latitude | DECIMAL(10,8) | | GPS latitude |
| longitude | DECIMAL(11,8) | | GPS longitude |
| is_active | BOOLEAN | DEFAULT true | Branch status |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_branch_code` on code
- `idx_branch_active` on is_active

### Members

#### Member
Stores member/customer information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| member_number | VARCHAR(50) | UNIQUE, NOT NULL | Member number |
| first_name | VARCHAR(100) | NOT NULL | First name |
| middle_name | VARCHAR(100) | | Middle name |
| last_name | VARCHAR(100) | NOT NULL | Last name |
| date_of_birth | DATE | NOT NULL | Date of birth |
| gender | ENUM | NOT NULL | MALE, FEMALE, OTHER |
| national_id | VARCHAR(50) | UNIQUE, NOT NULL | National ID |
| phone | VARCHAR(20) | UNIQUE, NOT NULL | Phone number |
| email | VARCHAR(255) | | Email address |
| address | TEXT | | Physical address |
| city | VARCHAR(100) | | City |
| country | VARCHAR(100) | | Country |
| postal_code | VARCHAR(20) | | Postal code |
| occupation | VARCHAR(100) | | Occupation |
| employer | VARCHAR(200) | | Employer name |
| monthly_income | DECIMAL(15,2) | | Monthly income |
| marital_status | ENUM | | SINGLE, MARRIED, DIVORCED, WIDOWED |
| next_of_kin_name | VARCHAR(200) | | Next of kin name |
| next_of_kin_phone | VARCHAR(20) | | Next of kin phone |
| next_of_kin_relationship | VARCHAR(50) | | Relationship |
| branch_id | UUID | FK, NOT NULL | Home branch |
| status | ENUM | NOT NULL | ACTIVE, INACTIVE, SUSPENDED, DECEASED |
| photo_url | VARCHAR(500) | | Photo URL |
| kyc_verified_at | TIMESTAMP | | KYC verification time |
| kyc_verified_by | UUID | FK | Verified by user |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_member_number` on member_number
- `idx_member_national_id` on national_id
- `idx_member_phone` on phone
- `idx_member_branch` on branch_id
- `idx_member_status` on status
- `idx_member_name` on (first_name, last_name)

#### MemberDocument
Stores member KYC documents.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| member_id | UUID | FK, NOT NULL | Member reference |
| document_type | ENUM | NOT NULL | NATIONAL_ID, PASSPORT, DRIVERS_LICENSE, UTILITY_BILL, PHOTO |
| document_number | VARCHAR(100) | | Document number |
| file_url | VARCHAR(500) | NOT NULL | File storage URL |
| issue_date | DATE | | Issue date |
| expiry_date | DATE | | Expiry date |
| is_verified | BOOLEAN | DEFAULT false | Verification status |
| verified_by | UUID | FK | Verified by user |
| verified_at | TIMESTAMP | | Verification time |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_document_member` on member_id
- `idx_document_type` on document_type

### Groups

#### Group
Stores solidarity group information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| group_number | VARCHAR(50) | UNIQUE, NOT NULL | Group number |
| name | VARCHAR(200) | NOT NULL | Group name |
| description | TEXT | | Group description |
| formation_date | DATE | NOT NULL | Formation date |
| meeting_day | VARCHAR(20) | | Meeting day |
| meeting_time | TIME | | Meeting time |
| meeting_location | TEXT | | Meeting location |
| branch_id | UUID | FK, NOT NULL | Branch reference |
| status | ENUM | NOT NULL | ACTIVE, INACTIVE, DISSOLVED |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_group_number` on group_number
- `idx_group_branch` on branch_id
- `idx_group_status` on status

#### GroupMember
Stores group membership relationships.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| group_id | UUID | FK, NOT NULL | Group reference |
| member_id | UUID | FK, NOT NULL | Member reference |
| role | ENUM | NOT NULL | CHAIRPERSON, SECRETARY, TREASURER, MEMBER |
| joined_date | DATE | NOT NULL | Join date |
| left_date | DATE | | Leave date |
| is_active | BOOLEAN | DEFAULT true | Membership status |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_group_member_group` on group_id
- `idx_group_member_member` on member_id
- `idx_group_member_active` on is_active

### Financial Products

#### Currency
Stores supported currencies.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| code | VARCHAR(3) | UNIQUE, NOT NULL | ISO currency code |
| name | VARCHAR(100) | NOT NULL | Currency name |
| symbol | VARCHAR(10) | NOT NULL | Currency symbol |
| decimal_places | INTEGER | DEFAULT 2 | Decimal places |
| is_active | BOOLEAN | DEFAULT true | Currency status |
| exchange_rate | DECIMAL(15,6) | DEFAULT 1.0 | Exchange rate to base |
| rate_updated_at | TIMESTAMP | | Rate update time |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_currency_code` on code
- `idx_currency_active` on is_active

#### Product
Stores loan and savings product definitions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| code | VARCHAR(50) | UNIQUE, NOT NULL | Product code |
| name | VARCHAR(200) | NOT NULL | Product name |
| product_type | ENUM | NOT NULL | LOAN, SAVINGS, FIXED_DEPOSIT |
| description | TEXT | | Product description |
| currency_id | UUID | FK, NOT NULL | Currency reference |
| min_amount | DECIMAL(15,2) | | Minimum amount |
| max_amount | DECIMAL(15,2) | | Maximum amount |
| interest_rate | DECIMAL(5,2) | | Interest rate % |
| interest_method | ENUM | | FLAT, DECLINING_BALANCE, REDUCING_BALANCE, COMPOUND |
| min_term_months | INTEGER | | Minimum term |
| max_term_months | INTEGER | | Maximum term |
| processing_fee_percent | DECIMAL(5,2) | | Processing fee % |
| processing_fee_fixed | DECIMAL(15,2) | | Fixed processing fee |
| penalty_rate | DECIMAL(5,2) | | Penalty rate % |
| grace_period_days | INTEGER | DEFAULT 0 | Grace period |
| requires_collateral | BOOLEAN | DEFAULT false | Collateral required |
| requires_guarantor | BOOLEAN | DEFAULT false | Guarantor required |
| min_guarantors | INTEGER | DEFAULT 0 | Min guarantors |
| is_active | BOOLEAN | DEFAULT true | Product status |
| terms_conditions | JSONB | | Terms and conditions |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_product_code` on code
- `idx_product_type` on product_type
- `idx_product_active` on is_active

#### ProductFee
Stores product-related fees.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| product_id | UUID | FK, NOT NULL | Product reference |
| name | VARCHAR(100) | NOT NULL | Fee name |
| fee_type | ENUM | NOT NULL | PROCESSING, MAINTENANCE, WITHDRAWAL, TRANSFER, PENALTY |
| amount | DECIMAL(15,2) | | Fixed amount |
| percentage | DECIMAL(5,2) | | Percentage amount |
| charge_frequency | ENUM | | ONE_TIME, MONTHLY, QUARTERLY, ANNUALLY |
| is_active | BOOLEAN | DEFAULT true | Fee status |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_product_fee_product` on product_id
- `idx_product_fee_type` on fee_type

### Accounts

#### Account
Stores member accounts (savings, current, etc.).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| account_number | VARCHAR(50) | UNIQUE, NOT NULL | Account number |
| member_id | UUID | FK | Member owner |
| group_id | UUID | FK | Group owner |
| product_id | UUID | FK, NOT NULL | Product reference |
| currency_id | UUID | FK, NOT NULL | Currency reference |
| branch_id | UUID | FK, NOT NULL | Branch reference |
| account_type | ENUM | NOT NULL | SAVINGS, CURRENT, FIXED_DEPOSIT, GROUP |
| balance | DECIMAL(15,2) | DEFAULT 0 | Current balance |
| available_balance | DECIMAL(15,2) | DEFAULT 0 | Available balance |
| minimum_balance | DECIMAL(15,2) | DEFAULT 0 | Minimum balance |
| interest_rate | DECIMAL(5,2) | | Interest rate % |
| status | ENUM | NOT NULL | ACTIVE, DORMANT, CLOSED, FROZEN |
| opened_date | DATE | NOT NULL | Opening date |
| closed_date | DATE | | Closing date |
| last_transaction_at | TIMESTAMP | | Last transaction |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_account_number` on account_number
- `idx_account_member` on member_id
- `idx_account_group` on group_id
- `idx_account_branch` on branch_id
- `idx_account_status` on status
- `idx_account_type` on account_type

**Constraints:**
- CHECK: Either member_id OR group_id must be set (not both)

### Loans

#### Loan
Stores loan applications and active loans.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| loan_number | VARCHAR(50) | UNIQUE, NOT NULL | Loan number |
| member_id | UUID | FK | Member borrower |
| group_id | UUID | FK | Group borrower |
| product_id | UUID | FK, NOT NULL | Product reference |
| currency_id | UUID | FK, NOT NULL | Currency reference |
| branch_id | UUID | FK, NOT NULL | Branch reference |
| principal_amount | DECIMAL(15,2) | NOT NULL | Principal amount |
| interest_rate | DECIMAL(5,2) | NOT NULL | Interest rate % |
| interest_method | ENUM | NOT NULL | Calculation method |
| term_months | INTEGER | NOT NULL | Loan term |
| processing_fee | DECIMAL(15,2) | DEFAULT 0 | Processing fee |
| total_amount | DECIMAL(15,2) | NOT NULL | Total repayable |
| outstanding_balance | DECIMAL(15,2) | NOT NULL | Outstanding balance |
| outstanding_principal | DECIMAL(15,2) | NOT NULL | Outstanding principal |
| outstanding_interest | DECIMAL(15,2) | NOT NULL | Outstanding interest |
| outstanding_fees | DECIMAL(15,2) | DEFAULT 0 | Outstanding fees |
| outstanding_penalty | DECIMAL(15,2) | DEFAULT 0 | Outstanding penalty |
| status | ENUM | NOT NULL | DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, DISBURSED, ACTIVE, PAID_OFF, WRITTEN_OFF, DEFAULTED |
| application_date | DATE | NOT NULL | Application date |
| approval_date | DATE | | Approval date |
| approved_by | UUID | FK | Approved by user |
| disbursement_date | DATE | | Disbursement date |
| disbursed_by | UUID | FK | Disbursed by user |
| first_payment_date | DATE | | First payment date |
| maturity_date | DATE | | Maturity date |
| purpose | TEXT | | Loan purpose |
| notes | TEXT | | Additional notes |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_loan_number` on loan_number
- `idx_loan_member` on member_id
- `idx_loan_group` on group_id
- `idx_loan_branch` on branch_id
- `idx_loan_status` on status
- `idx_loan_disbursement_date` on disbursement_date

**Constraints:**
- CHECK: Either member_id OR group_id must be set (not both)

#### LoanSchedule
Stores loan repayment schedule.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| loan_id | UUID | FK, NOT NULL | Loan reference |
| installment_number | INTEGER | NOT NULL | Installment number |
| due_date | DATE | NOT NULL | Due date |
| principal_due | DECIMAL(15,2) | NOT NULL | Principal due |
| interest_due | DECIMAL(15,2) | NOT NULL | Interest due |
| fees_due | DECIMAL(15,2) | DEFAULT 0 | Fees due |
| total_due | DECIMAL(15,2) | NOT NULL | Total due |
| principal_paid | DECIMAL(15,2) | DEFAULT 0 | Principal paid |
| interest_paid | DECIMAL(15,2) | DEFAULT 0 | Interest paid |
| fees_paid | DECIMAL(15,2) | DEFAULT 0 | Fees paid |
| penalty_paid | DECIMAL(15,2) | DEFAULT 0 | Penalty paid |
| total_paid | DECIMAL(15,2) | DEFAULT 0 | Total paid |
| balance | DECIMAL(15,2) | NOT NULL | Remaining balance |
| status | ENUM | NOT NULL | PENDING, PARTIAL, PAID, OVERDUE |
| paid_date | DATE | | Payment date |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_schedule_loan` on loan_id
- `idx_schedule_due_date` on due_date
- `idx_schedule_status` on status

#### LoanRepayment
Stores loan repayment transactions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| loan_id | UUID | FK, NOT NULL | Loan reference |
| transaction_id | UUID | FK | Transaction reference |
| amount | DECIMAL(15,2) | NOT NULL | Payment amount |
| principal_amount | DECIMAL(15,2) | NOT NULL | Principal portion |
| interest_amount | DECIMAL(15,2) | NOT NULL | Interest portion |
| fees_amount | DECIMAL(15,2) | DEFAULT 0 | Fees portion |
| penalty_amount | DECIMAL(15,2) | DEFAULT 0 | Penalty portion |
| payment_date | DATE | NOT NULL | Payment date |
| receipt_number | VARCHAR(50) | | Receipt number |
| payment_method | ENUM | NOT NULL | CASH, MOBILE_MONEY, BANK_TRANSFER, CHEQUE |
| notes | TEXT | | Payment notes |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_repayment_loan` on loan_id
- `idx_repayment_transaction` on transaction_id
- `idx_repayment_date` on payment_date

#### Collateral
Stores loan collateral information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| loan_id | UUID | FK, NOT NULL | Loan reference |
| collateral_type | ENUM | NOT NULL | REAL_ESTATE, VEHICLE, EQUIPMENT, INVENTORY, SECURITIES, OTHER |
| description | TEXT | NOT NULL | Collateral description |
| estimated_value | DECIMAL(15,2) | NOT NULL | Estimated value |
| forced_sale_value | DECIMAL(15,2) | | Forced sale value |
| location | TEXT | | Collateral location |
| registration_number | VARCHAR(100) | | Registration number |
| document_url | VARCHAR(500) | | Document URL |
| valuation_date | DATE | | Valuation date |
| valued_by | UUID | FK | Valued by user |
| status | ENUM | NOT NULL | REGISTERED, VERIFIED, RELEASED, LIQUIDATED |
| release_date | DATE | | Release date |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_collateral_loan` on loan_id
- `idx_collateral_type` on collateral_type
- `idx_collateral_status` on status

#### Guarantor
Stores loan guarantor information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| loan_id | UUID | FK, NOT NULL | Loan reference |
| member_id | UUID | FK | Member guarantor |
| name | VARCHAR(200) | NOT NULL | Guarantor name |
| national_id | VARCHAR(50) | NOT NULL | National ID |
| phone | VARCHAR(20) | NOT NULL | Phone number |
| email | VARCHAR(255) | | Email address |
| address | TEXT | | Physical address |
| relationship | VARCHAR(100) | | Relationship to borrower |
| guaranteed_amount | DECIMAL(15,2) | NOT NULL | Guaranteed amount |
| status | ENUM | NOT NULL | PENDING, APPROVED, REJECTED, RELEASED |
| approval_date | DATE | | Approval date |
| approved_by | UUID | FK | Approved by user |
| signature_url | VARCHAR(500) | | Signature URL |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_guarantor_loan` on loan_id
- `idx_guarantor_member` on member_id
- `idx_guarantor_status` on status

### Transactions

#### Transaction
Stores all financial transactions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| transaction_number | VARCHAR(50) | UNIQUE, NOT NULL | Transaction number |
| account_id | UUID | FK | Account reference |
| member_id | UUID | FK | Member reference |
| branch_id | UUID | FK, NOT NULL | Branch reference |
| currency_id | UUID | FK, NOT NULL | Currency reference |
| transaction_type | ENUM | NOT NULL | DEPOSIT, WITHDRAWAL, TRANSFER, LOAN_DISBURSEMENT, LOAN_REPAYMENT, FEE, INTEREST |
| amount | DECIMAL(15,2) | NOT NULL | Transaction amount |
| balance_before | DECIMAL(15,2) | | Balance before |
| balance_after | DECIMAL(15,2) | | Balance after |
| description | TEXT | | Transaction description |
| reference_number | VARCHAR(100) | | Reference number |
| payment_method | ENUM | NOT NULL | CASH, MOBILE_MONEY, BANK_TRANSFER, CHEQUE |
| payment_provider_id | UUID | FK | Payment provider |
| external_reference | VARCHAR(200) | | External reference |
| processed_by | UUID | FK, NOT NULL | Processed by user |
| transaction_date | DATE | NOT NULL | Transaction date |
| processed_at | TIMESTAMP | NOT NULL | Processing time |
| status | ENUM | NOT NULL | PENDING, COMPLETED, FAILED, REVERSED |
| reversed_by | UUID | FK | Reversed by user |
| reversed_at | TIMESTAMP | | Reversal time |
| reversal_reason | TEXT | | Reversal reason |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_transaction_number` on transaction_number
- `idx_transaction_account` on account_id
- `idx_transaction_member` on member_id
- `idx_transaction_branch` on branch_id
- `idx_transaction_date` on transaction_date
- `idx_transaction_type` on transaction_type
- `idx_transaction_status` on status

#### PaymentProvider
Stores payment provider configurations.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| code | VARCHAR(50) | UNIQUE, NOT NULL | Provider code |
| name | VARCHAR(200) | NOT NULL | Provider name |
| provider_type | ENUM | NOT NULL | MOBILE_MONEY, BANK, CARD_PROCESSOR |
| configuration | JSONB | | Provider config |
| is_active | BOOLEAN | DEFAULT true | Provider status |
| is_mock | BOOLEAN | DEFAULT false | Mock provider flag |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_provider_code` on code
- `idx_provider_type` on provider_type
- `idx_provider_active` on is_active

### Accounting

#### ChartOfAccounts
Stores chart of accounts for double-entry bookkeeping.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| account_code | VARCHAR(50) | UNIQUE, NOT NULL | Account code |
| account_name | VARCHAR(200) | NOT NULL | Account name |
| account_type | ENUM | NOT NULL | ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE |
| parent_id | UUID | FK | Parent account |
| description | TEXT | | Account description |
| is_active | BOOLEAN | DEFAULT true | Account status |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_coa_code` on account_code
- `idx_coa_type` on account_type
- `idx_coa_parent` on parent_id

#### JournalEntry
Stores double-entry journal entries.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| entry_number | VARCHAR(50) | UNIQUE, NOT NULL | Entry number |
| transaction_id | UUID | FK | Transaction reference |
| account_id | UUID | FK, NOT NULL | Account reference |
| entry_type | ENUM | NOT NULL | DEBIT, CREDIT |
| debit_amount | DECIMAL(15,2) | DEFAULT 0 | Debit amount |
| credit_amount | DECIMAL(15,2) | DEFAULT 0 | Credit amount |
| description | TEXT | | Entry description |
| posting_date | DATE | NOT NULL | Posting date |
| posted_by | UUID | FK, NOT NULL | Posted by user |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |
| updated_at | TIMESTAMP | NOT NULL | Last update timestamp |

**Indexes:**
- `idx_journal_entry_number` on entry_number
- `idx_journal_transaction` on transaction_id
- `idx_journal_account` on account_id
- `idx_journal_posting_date` on posting_date

**Constraints:**
- CHECK: Either debit_amount OR credit_amount must be > 0 (not both)

### Audit

#### AuditLog
Stores audit trail of all system actions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| user_id | UUID | FK | User reference |
| action | VARCHAR(100) | NOT NULL | Action performed |
| entity_type | VARCHAR(100) | NOT NULL | Entity type |
| entity_id | UUID | | Entity ID |
| old_values | JSONB | | Old values |
| new_values | JSONB | | New values |
| ip_address | VARCHAR(45) | | IP address |
| user_agent | TEXT | | User agent |
| created_at | TIMESTAMP | NOT NULL | Creation timestamp |

**Indexes:**
- `idx_audit_user` on user_id
- `idx_audit_entity` on (entity_type, entity_id)
- `idx_audit_created` on created_at
- `idx_audit_action` on action

## Database Constraints

### Foreign Key Constraints
All foreign key relationships enforce referential integrity with appropriate ON DELETE and ON UPDATE actions:
- Most relationships use `ON DELETE RESTRICT` to prevent accidental deletion
- Audit logs use `ON DELETE SET NULL` to preserve history
- Cascade deletes are used sparingly (e.g., loan schedules when loan is deleted)

### Check Constraints
- Amounts must be >= 0
- Interest rates must be between 0 and 100
- Dates must be logical (e.g., end_date > start_date)
- Status transitions must be valid

### Unique Constraints
- Composite unique constraints on natural keys
- Unique indexes on frequently queried columns

## Performance Considerations

### Indexing Strategy
- Primary keys (UUID) with B-tree indexes
- Foreign keys indexed for join performance
- Composite indexes for common query patterns
- Partial indexes for filtered queries (e.g., active records only)

### Partitioning
Consider partitioning for large tables:
- `Transaction` table by transaction_date (monthly partitions)
- `AuditLog` table by created_at (monthly partitions)
- `JournalEntry` table by posting_date (monthly partitions)

### Archiving
Implement archiving strategy for:
- Closed accounts (after 7 years)
- Paid-off loans (after 7 years)
- Old transactions (after 7 years)
- Audit logs (after 7 years)

## Data Integrity

### Triggers
Implement database triggers for:
- Automatic timestamp updates (updated_at)
- Balance calculations and validations
- Status transition validations
- Audit log generation
- Journal entry validation (debits = credits)

### Stored Procedures
Create stored procedures for:
- Interest calculation
- Loan schedule generation
- Balance updates
- Report generation
- Data archiving

## Backup Strategy

### Full Backups
- Daily full backups at 2 AM
- Retained for 30 days
- Stored in encrypted format
- Tested monthly

### Incremental Backups
- WAL archiving every 15 minutes
- Retained for 7 days
- Enables point-in-time recovery

### Backup Verification
- Automated restore tests weekly
- Backup integrity checks daily
- Offsite backup replication

## Migration Strategy

### Schema Versioning
- Use migration tool (Prisma Migrate)
- Version control all migrations
- Test migrations on staging first
- Rollback plan for each migration

### Zero-Downtime Migrations
- Use blue-green deployment
- Backward-compatible changes first
- Feature flags for new functionality
- Gradual rollout strategy