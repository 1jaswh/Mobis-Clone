import { UserRole } from '@prisma/client';

/**
 * JWT Payload structure for authentication tokens
 */
export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  branchId?: string;
  iat?: number;
  exp?: number;
}

/**
 * Authenticated user object available in request context
 */
export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  branchId?: string;
  firstName: string;
  lastName: string;
}

/**
 * User creation payload
 */
export interface CreateUserPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  branchId?: string;
}

/**
 * User update payload
 */
export interface UpdateUserPayload {
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole;
  branchId?: string;
  isActive?: boolean;
}