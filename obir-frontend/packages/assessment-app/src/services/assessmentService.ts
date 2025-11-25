/**
 * Mock Assessment Service
 * Purpose: Simulate API calls for assessments (R1 - no backend)
 */
import { AssessmentFormData, AssessmentListItem, AssessmentStatus } from '../types/assessment';

const STORAGE_KEY = 'obir_assessments';
const DRAFTS_KEY = 'obir_assessment_drafts';

// Local storage helpers
const getAssessmentsFromStorage = (): AssessmentFormData[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveAssessmentsToStorage = (assessments: AssessmentFormData[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(assessments));
};

const getDraftsFromStorage = (): AssessmentFormData[] => {
  const data = localStorage.getItem(DRAFTS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveDraftsToStorage = (drafts: AssessmentFormData[]) => {
  localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
};

export const assessmentService = {
  // Get all assessments
  getAssessments: async (): Promise<AssessmentListItem[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300)); // Simulate API delay
    const assessments = getAssessmentsFromStorage();
    return assessments.map((a) => ({
      id: a.id!,
      clientName: a.clientName,
      lifeStage: a.lifeStage,
      status: a.status,
      createdAt: a.createdAt || new Date(),
      updatedAt: a.updatedAt || new Date(),
      assessorName: a.assessorName || 'Unknown',
    }));
  },

  // Get assessment by ID
  getAssessmentById: async (id: string): Promise<AssessmentFormData | null> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const assessments = getAssessmentsFromStorage();
    const drafts = getDraftsFromStorage();
    const allAssessments = [...assessments, ...drafts];
    return allAssessments.find((a) => a.id === id) || null;
  },

  // Create new assessment
  createAssessment: async (assessment: AssessmentFormData): Promise<AssessmentFormData> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const newAssessment: AssessmentFormData = {
      ...assessment,
      id: `assessment-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    const assessments = getAssessmentsFromStorage();
    assessments.push(newAssessment);
    saveAssessmentsToStorage(assessments);
    
    return newAssessment;
  },

  // Update assessment
  updateAssessment: async (id: string, data: Partial<AssessmentFormData>): Promise<AssessmentFormData> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const assessments = getAssessmentsFromStorage();
    const index = assessments.findIndex((a) => a.id === id);
    
    if (index === -1) throw new Error('Assessment not found');
    
    const updated = {
      ...assessments[index],
      ...data,
      updatedAt: new Date(),
    } as AssessmentFormData;
    
    assessments[index] = updated;
    saveAssessmentsToStorage(assessments);
    return updated;
  },

  // Delete assessment (soft delete - move to drafts if not completed)
  deleteAssessment: async (id: string): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const assessments = getAssessmentsFromStorage();
    const drafts = getDraftsFromStorage();
    
    const index = assessments.findIndex((a) => a.id === id);
    if (index !== -1) {
      const assessment = assessments[index];
      if (assessment && assessment.status === AssessmentStatus.DRAFT) {
        assessments.splice(index, 1);
      }
      saveAssessmentsToStorage(assessments);
    }
    
    const draftIndex = drafts.findIndex((a) => a.id === id);
    if (draftIndex !== -1) {
      drafts.splice(draftIndex, 1);
      saveDraftsToStorage(drafts);
    }
  },

  // Save as draft
  saveDraft: async (draft: AssessmentFormData): Promise<AssessmentFormData> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const drafts = getDraftsFromStorage();
    
    const existingIndex = drafts.findIndex((d) => d.id === draft.id);
    const savedDraft: AssessmentFormData = {
      ...draft,
      id: draft.id || `draft-${Date.now()}`,
      status: AssessmentStatus.DRAFT,
      lastSavedAt: new Date(),
      updatedAt: new Date(),
    };
    
    if (existingIndex !== -1) {
      drafts[existingIndex] = savedDraft;
    } else {
      savedDraft.createdAt = new Date();
      drafts.push(savedDraft);
    }
    
    saveDraftsToStorage(drafts);
    return savedDraft;
  },

  // Get all drafts
  getDrafts: async (): Promise<AssessmentFormData[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return getDraftsFromStorage();
  },

  // Load draft by ID
  loadDraft: async (id: string): Promise<AssessmentFormData | null> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const drafts = getDraftsFromStorage();
    return drafts.find((d) => d.id === id) || null;
  },

  // Submit assessment (triggers range calculation)
  submitAssessment: async (assessment: AssessmentFormData): Promise<{ assessmentId: string; rangeId: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const submittedAssessment: AssessmentFormData = {
      ...assessment,
      status: AssessmentStatus.SUBMITTED,
      updatedAt: new Date(),
    };
    
    // Remove from drafts
    const drafts = getDraftsFromStorage();
    const draftIndex = drafts.findIndex((d) => d.id === assessment.id);
    if (draftIndex !== -1) {
      drafts.splice(draftIndex, 1);
      saveDraftsToStorage(drafts);
    }
    
    // Add to assessments
    const assessments = getAssessmentsFromStorage();
    const existingIndex = assessments.findIndex((a) => a.id === assessment.id);
    if (existingIndex !== -1) {
      assessments[existingIndex] = submittedAssessment;
    } else {
      assessments.push(submittedAssessment);
    }
    saveAssessmentsToStorage(assessments);
    
    // Return mock range ID
    return {
      assessmentId: assessment.id!,
      rangeId: `range-${Date.now()}`,
    };
  },
};
