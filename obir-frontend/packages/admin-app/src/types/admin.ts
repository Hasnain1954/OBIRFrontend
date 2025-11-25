/**
 * Admin Module Types
 * Purpose: TypeScript interfaces for administration
 */

export enum UserRole {
  ADMIN = 'admin',
  CASEWORKER = 'caseworker',
  APPROVER = 'approver',
  VIEWER = 'viewer',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  organizationId: string;
  organizationName: string;
  tier?: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

export interface Organization {
  id: string;
  name: string;
  tier: string;
  activeUsers: number;
}

export interface WeightingRule {
  id: string;
  domain: string;
  weight: number;
  tier: string;
  updatedBy: string;
  updatedAt: Date;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  timestamp: Date;
  ipAddress?: string;
}

export interface UserFormData {
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  organizationId: string;
  tier?: string;
}
