/**
 * Assessment Validation Schemas
 * Purpose: Zod schemas for form validation
 */
import { z } from 'zod';
import { LifeStage, AssessmentStatus } from '../types/assessment';

// Attribution schema
export const attributionSchema = z.object({
  questionId: z.string(),
  domain: z.string(),
  score: z.number().min(1).max(7),
  notes: z.string().optional(),
});

// Question response schema
export const questionResponseSchema = z.object({
  questionId: z.string().min(1, 'Question ID is required'),
  value: z.union([z.string(), z.number()]),
  attribution: attributionSchema.optional(),
});

// Likert scale specific validation
export const likertResponseSchema = z.object({
  questionId: z.string().min(1, 'Question ID is required'),
  value: z.number().min(1, 'Please select a value').max(7, 'Value must be between 1 and 7'),
  attribution: attributionSchema.optional(),
});

// Text response validation
export const textResponseSchema = z.object({
  questionId: z.string().min(1, 'Question ID is required'),
  value: z.string().min(1, 'This field is required'),
  attribution: attributionSchema.optional(),
});

// Dropdown response validation
export const dropdownResponseSchema = z.object({
  questionId: z.string().min(1, 'Question ID is required'),
  value: z.string().min(1, 'Please select an option'),
  attribution: attributionSchema.optional(),
});

// Assessment form schema
export const assessmentFormSchema = z.object({
  id: z.string().optional(),
  clientId: z.string().min(1, 'Client ID is required'),
  clientName: z.string().min(1, 'Client name is required'),
  lifeStage: z.nativeEnum(LifeStage, {
    errorMap: () => ({ message: 'Please select a life stage' }),
  }),
  assessorId: z.string().optional(),
  assessorName: z.string().optional(),
  organizationId: z.string().optional(),
  responses: z.array(questionResponseSchema).min(1, 'At least one response is required'),
  signature: z.string().optional(),
  signedAt: z.date().optional(),
  status: z.nativeEnum(AssessmentStatus),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  lastSavedAt: z.date().optional(),
});

// Draft assessment schema (less strict)
export const draftAssessmentSchema = assessmentFormSchema.partial({
  responses: true,
  lifeStage: true,
});

// Submit assessment schema (strict)
export const submitAssessmentSchema = assessmentFormSchema
  .refine((data) => data.responses.length > 0, {
    message: 'Assessment must have at least one response',
    path: ['responses'],
  })
  .refine((data) => data.signature !== undefined && data.signature.length > 0, {
    message: 'Digital signature is required to submit',
    path: ['signature'],
  });

export type AssessmentFormValues = z.infer<typeof assessmentFormSchema>;
export type DraftAssessmentValues = z.infer<typeof draftAssessmentSchema>;
export type SubmitAssessmentValues = z.infer<typeof submitAssessmentSchema>;
