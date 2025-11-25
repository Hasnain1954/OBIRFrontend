/**
 * Range Module Types
 * Purpose: TypeScript interfaces for indicative range data
 */

export enum RangeStatus {
  PENDING = 'pending',
  CALCULATED = 'calculated',
  OVERRIDDEN = 'overridden',
  PENDING_APPROVAL = 'pending_approval',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum ApprovalTrigger {
  HIGH_RANGE = 'high_range',          // BR01: >$105,000
  OTHER_AGENCY_FUNDING = 'other_agency_funding', // BR02
  MANUAL_OVERRIDE = 'manual_override',  // BR03
  TIER_X = 'tier_x',                    // BR04
  UPDATED_ASSESSMENT = 'updated_assessment', // BR06
}

export interface Attribution {
  domain: string;
  rawScore: number;
  weightedScore: number;
  questions: {
    questionId: string;
    text: string;
    response: number;
  }[];
}

export interface ServicePackage {
  id: string;
  name: string;
  description: string;
  estimatedCost: number;
  category: string;
}

export interface RangeCalculation {
  id: string;
  assessmentId: string;
  clientName: string;
  lifeStage: string;
  attributions: Attribution[];
  minRange: number;
  maxRange: number;
  recommendedPackages: ServicePackage[];
  status: RangeStatus;
  calculatedAt: Date;
  calculatedBy?: string;
}

export interface RangeOverride {
  overriddenBy: string;
  overriddenAt: Date;
  originalMin: number;
  originalMax: number;
  newMin: number;
  newMax: number;
  justification: string;
}

export interface FunderAllocation {
  funderId: string;
  funderName: string;
  allocatedAmount: number;
  percentage: number;
}

export interface IndicativeRange {
  id: string;
  assessmentId: string;
  clientId: string;
  clientName: string;
  calculation: RangeCalculation;
  override?: RangeOverride;
  funderAllocations?: FunderAllocation[];
  approvalTriggers: ApprovalTrigger[];
  requiresApproval: boolean;
  status: RangeStatus;
  createdAt: Date;
  updatedAt: Date;
  approvedBy?: string;
  approvedAt?: Date;
  rejectionReason?: string;
}

export interface WeightingRule {
  domain: string;
  weight: number;
  minThreshold?: number;
  maxThreshold?: number;
}
