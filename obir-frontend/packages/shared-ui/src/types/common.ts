/**
 * Common Types
 * Purpose: Shared TypeScript types across all modules
 */

export type AccessTier = '1A' | '1B' | '2A' | '2B' | '3' | '4' | '5' | '6';

export interface User {
  userId: string;
  username: string;
  tier: AccessTier;
  organizationId: string;
  email?: string;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';
