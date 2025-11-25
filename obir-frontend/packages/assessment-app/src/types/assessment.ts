/**
 * Assessment Module Types
 * Purpose: TypeScript interfaces for assessment data
 */

export enum LifeStage {
  INFANT = 'infant',
  CHILD = 'child',
  ADOLESCENT = 'adolescent',
  ADULT = 'adult',
  OLDER_ADULT = 'older_adult',
}

export enum QuestionType {
  LIKERT = 'likert',
  TEXT = 'text',
  DROPDOWN = 'dropdown',
  NUMBER = 'number',
}

export enum AssessmentStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  COMPLETED = 'completed',
}

export interface Attribution {
  questionId: string;
  domain: string;
  score: number;
  notes?: string;
}

export interface Question {
  id: string;
  text: string;
  type: QuestionType;
  domain?: string;
  required: boolean;
  options?: { value: string | number; label: string }[];
  min?: number;
  max?: number;
  helperText?: string;
}

export interface QuestionResponse {
  questionId: string;
  value: string | number;
  attribution?: Attribution;
}

export interface AssessmentFormData {
  id?: string;
  clientId: string;
  clientName: string;
  lifeStage: LifeStage;
  assessorId?: string;
  assessorName?: string;
  organizationId?: string;
  responses: QuestionResponse[];
  signature?: string;
  signedAt?: Date;
  status: AssessmentStatus;
  createdAt?: Date;
  updatedAt?: Date;
  lastSavedAt?: Date;
}

export interface AssessmentTemplate {
  id: string;
  name: string;
  lifeStage: LifeStage;
  questions: Question[];
  version: string;
}

export interface AssessmentListItem {
  id: string;
  clientName: string;
  lifeStage: LifeStage;
  status: AssessmentStatus;
  createdAt: Date;
  updatedAt: Date;
  assessorName: string;
}
