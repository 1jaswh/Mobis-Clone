// User & Authentication Types
export enum UserRole {
  SUPERADMIN = 'SUPERADMIN',
  BRANCH_ADMIN = 'BRANCH_ADMIN',
  TELLER = 'TELLER',
  FIELD_AGENT = 'FIELD_AGENT',
  MEMBER = 'MEMBER',
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  branchId?: string;
  branch?: Branch;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

// Branch Types
export interface Branch {
  id: string;
  code: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  district?: string;
  region?: string;
  latitude?: number;
  longitude?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Member Types
export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export enum MaritalStatus {
  SINGLE = 'SINGLE',
  MARRIED = 'MARRIED',
  DIVORCED = 'DIVORCED',
  WIDOWED = 'WIDOWED',
  SEPARATED = 'SEPARATED',
}

export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  DECEASED = 'DECEASED',
  DELETED = 'DELETED',
}

export interface Member {
  id: string;
  memberNumber: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  nationalId: string;
  phone: string;
  alternativePhone?: string;
  email?: string;
  address?: string;
  village?: string;
  parish?: string;
  subCounty?: string;
  district?: string;
  postalCode?: string;
  occupation?: string;
  employer?: string;
  monthlyIncome?: number;
  maritalStatus?: MaritalStatus;
  nextOfKinName?: string;
  nextOfKinPhone?: string;
  nextOfKinRelationship?: string;
  branchId: string;
  branch?: Branch;
  status: MemberStatus;
  photoUrl?: string;
  kycVerifiedAt?: string;
  kycVerifiedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MemberStatistics {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
  kycVerified: number;
  withAccounts: number;
  withLoans: number;
  kycVerificationRate: number;
}

// Account Types
export enum AccountType {
  SAVINGS = 'SAVINGS',
  CURRENT = 'CURRENT',
  FIXED_DEPOSIT = 'FIXED_DEPOSIT',
  GROUP = 'GROUP',
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  DORMANT = 'DORMANT',
  CLOSED = 'CLOSED',
  FROZEN = 'FROZEN',
}

export interface Account {
  id: string;
  accountNumber: string;
  memberId?: string;
  member?: Member;
  groupId?: string;
  productId: string;
  currencyId: string;
  branchId: string;
  branch?: Branch;
  accountType: AccountType;
  balance: number;
  availableBalance: number;
  minimumBalance: number;
  interestRate?: number;
  status: AccountStatus;
  openedDate: string;
  closedDate?: string;
  lastTransactionAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccountStatistics {
  total: number;
  active: number;
  dormant: number;
  closed: number;
  totalBalance: number;
  averageBalance: number;
  byType: Record<AccountType, number>;
}

// Group Types
export enum GroupType {
  SAVINGS = 'SAVINGS',
  CREDIT = 'CREDIT',
  MIXED = 'MIXED',
}

export enum GroupStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  DISSOLVED = 'DISSOLVED',
}

export enum GroupMemberRole {
  CHAIRPERSON = 'CHAIRPERSON',
  SECRETARY = 'SECRETARY',
  TREASURER = 'TREASURER',
  MEMBER = 'MEMBER',
}

export interface Group {
  id: string;
  groupNumber: string;
  name: string;
  type: GroupType;
  description?: string;
  formationDate: string;
  meetingDay?: string;
  meetingTime?: string;
  meetingLocation?: string;
  minMembers: number;
  maxMembers?: number;
  registrationFee: number;
  monthlyContribution: number;
  village?: string;
  parish?: string;
  subCounty?: string;
  district?: string;
  branchId: string;
  branch?: Branch;
  status: GroupStatus;
  createdAt: string;
  updatedAt: string;
}

// Transaction Types
export enum TransactionType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  TRANSFER = 'TRANSFER',
  LOAN_DISBURSEMENT = 'LOAN_DISBURSEMENT',
  LOAN_REPAYMENT = 'LOAN_REPAYMENT',
  FEE = 'FEE',
  INTEREST = 'INTEREST',
  PENALTY = 'PENALTY',
  REVERSAL = 'REVERSAL',
}

export enum PaymentMethod {
  CASH = 'CASH',
  MOBILE_MONEY = 'MOBILE_MONEY',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CHEQUE = 'CHEQUE',
  CARD = 'CARD',
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REVERSED = 'REVERSED',
  CANCELLED = 'CANCELLED',
}

export interface Transaction {
  id: string;
  transactionNumber: string;
  accountId?: string;
  account?: Account;
  memberId?: string;
  member?: Member;
  branchId: string;
  branch?: Branch;
  currencyId: string;
  transactionType: TransactionType;
  amount: number;
  balanceBefore?: number;
  balanceAfter?: number;
  description?: string;
  referenceNumber?: string;
  paymentMethod: PaymentMethod;
  paymentProviderId?: string;
  externalReference?: string;
  processedBy: string;
  transactionDate: string;
  processedAt: string;
  status: TransactionStatus;
  reversedBy?: string;
  reversedAt?: string;
  reversalReason?: string;
  createdAt: string;
  updatedAt: string;
}

// Loan Types
export enum LoanStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  DISBURSED = 'DISBURSED',
  ACTIVE = 'ACTIVE',
  PAID_OFF = 'PAID_OFF',
  WRITTEN_OFF = 'WRITTEN_OFF',
  DEFAULTED = 'DEFAULTED',
  RESTRUCTURED = 'RESTRUCTURED',
}

export enum LoanType {
  PERSONAL = 'PERSONAL',
  BUSINESS = 'BUSINESS',
  EMERGENCY = 'EMERGENCY',
  AGRICULTURAL = 'AGRICULTURAL',
  GROUP = 'GROUP',
  EDUCATION = 'EDUCATION',
  HOUSING = 'HOUSING',
}

export interface Loan {
  id: string;
  loanNumber: string;
  memberId?: string;
  member?: Member;
  groupId?: string;
  group?: Group;
  productId: string;
  currencyId: string;
  branchId: string;
  branch?: Branch;
  loanType: LoanType;
  principalAmount: number;
  interestRate: number;
  termMonths: number;
  processingFee: number;
  totalAmount: number;
  outstandingBalance: number;
  outstandingPrincipal: number;
  outstandingInterest: number;
  outstandingFees: number;
  outstandingPenalty: number;
  status: LoanStatus;
  applicationDate: string;
  approvalDate?: string;
  approvedBy?: string;
  disbursementDate?: string;
  disbursedBy?: string;
  firstPaymentDate?: string;
  maturityDate?: string;
  purpose?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Dashboard Types
export interface DashboardStats {
  totalMembers: number;
  activeMembers: number;
  totalAccounts: number;
  totalDeposits: number;
  totalLoans: number;
  activeLoans: number;
  totalLoansDisbursed: number;
  outstandingLoans: number;
  portfolioAtRisk30: number;
  par30Percentage: number;
  collectionRate: number;
}

// API Response Types
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiError {
  statusCode: number;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}