/**
 * Workflow Module Types
 * Purpose: TypeScript interfaces for approval workflows
 */

export enum WorkflowItemType {
  RANGE = 'range',
  PLAN = 'plan',
  ASSESSMENT = 'assessment',
}

export enum WorkflowStatus {
  PENDING = 'pending',
  IN_REVIEW = 'in_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  RETURNED = 'returned',
}

export enum WorkflowAction {
  APPROVE = 'approve',
  REJECT = 'reject',
  REQUEST_CHANGES = 'request_changes',
}

export interface WorkflowComment {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: Date;
}

export interface WorkflowTimelineEvent {
  id: string;
  action: string;
  performedBy: string;
  performedAt: Date;
  comment?: string;
  metadata?: Record<string, any>;
}

export interface WorkflowItem {
  id: string;
  type: WorkflowItemType;
  itemId: string;
  clientName: string;
  submittedBy: string;
  submittedAt: Date;
  status: WorkflowStatus;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  triggers: string[];
  assignedTo?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  decision?: WorkflowAction;
  decisionReason?: string;
  comments: WorkflowComment[];
  timeline: WorkflowTimelineEvent[];
  metadata: {
    assessmentId?: string;
    rangeAmount?: string;
    planTotal?: number;
    organizationId?: string;
  };
}

export interface ApprovalDecision {
  action: WorkflowAction;
  comment: string;
  assignTo?: string;
}

export interface WorkflowFilters {
  status?: WorkflowStatus;
  type?: WorkflowItemType;
  dateFrom?: Date;
  dateTo?: Date;
  priority?: string;
  submittedBy?: string;
}

export interface WorkflowStats {
  totalPending: number;
  totalInReview: number;
  totalApproved: number;
  totalRejected: number;
  averageReviewTime: number;
}
