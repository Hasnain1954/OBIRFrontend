/**
 * Plan Module Types
 * Purpose: TypeScript interfaces for support plan management
 */

export enum PlanStatus {
  DRAFT = 'draft',
  PENDING_APPROVAL = 'pending_approval',
  APPROVED = 'approved',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum LineItemCategory {
  THERAPY = 'therapy',
  MEDICATION = 'medication',
  HOUSING = 'housing',
  TRANSPORT = 'transport',
  EDUCATION = 'education',
  EMPLOYMENT = 'employment',
  COMMUNITY_SUPPORT = 'community_support',
  OTHER = 'other',
}

export interface LineItem {
  id: string;
  category: LineItemCategory;
  description: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  provider?: string;
  startDate?: Date;
  endDate?: Date;
  notes?: string;
}

export interface Plan {
  id: string;
  rangeId: string;
  clientId: string;
  clientName: string;
  status: PlanStatus;
  version: number;
  totalBudget: number;
  allocatedBudget: number;
  remainingBudget: number;
  lineItems: LineItem[];
  sharedWithProviders: string[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  approvedAt?: Date;
  approvedBy?: string;
}

export interface LineItemFormData {
  category: LineItemCategory;
  description: string;
  quantity: number;
  unitCost: number;
  provider?: string;
  startDate?: Date;
  endDate?: Date;
  notes?: string;
}

export interface PlanFilters {
  status?: PlanStatus;
  clientId?: string;
  dateFrom?: Date;
  dateTo?: Date;
}
