/**
 * Mock Range Service
 * Purpose: Simulate range calculation and management (R1 - no backend)
 */
import { IndicativeRange, RangeStatus, RangeCalculation, ApprovalTrigger, WeightingRule } from '../types/range';

const STORAGE_KEY = 'obir_ranges';
const WEIGHTINGS_KEY = 'obir_weightings';

// Default weighting rules
const DEFAULT_WEIGHTINGS: WeightingRule[] = [
  { domain: 'Independence', weight: 0.25 },
  { domain: 'Support', weight: 0.20 },
  { domain: 'Social Participation', weight: 0.20 },
  { domain: 'Safety', weight: 0.15 },
  { domain: 'Development', weight: 0.20 },
];

const getRangesFromStorage = (): IndicativeRange[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveRangesToStorage = (ranges: IndicativeRange[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ranges));
};

const getWeightingsFromStorage = (): WeightingRule[] => {
  const data = localStorage.getItem(WEIGHTINGS_KEY);
  return data ? JSON.parse(data) : DEFAULT_WEIGHTINGS;
};

// Calculate range based on attributions and weightings
const calculateRange = (attributions: any[], weightings: WeightingRule[]) => {
  let totalWeightedScore = 0;
  
  attributions.forEach(attr => {
    const weighting = weightings.find(w => w.domain === attr.domain);
    const weight = weighting?.weight || 0;
    totalWeightedScore += attr.score * weight;
  });

  // Simplified calculation: Base amount + (weighted score * multiplier)
  const baseAmount = 15000;
  const multiplier = 10000;
  const calculatedAmount = baseAmount + (totalWeightedScore * multiplier);
  
  return {
    minRange: Math.round(calculatedAmount * 0.8),
    maxRange: Math.round(calculatedAmount * 1.2),
  };
};

// Check business rules for approval triggers
const checkApprovalTriggers = (range: IndicativeRange): ApprovalTrigger[] => {
  const triggers: ApprovalTrigger[] = [];
  
  // BR01: High indicative ranges (>$105,000)
  if (range.calculation.maxRange > 105000) {
    triggers.push(ApprovalTrigger.HIGH_RANGE);
  }
  
  // BR02: Other agency funding (check allocations)
  if (range.funderAllocations && range.funderAllocations.length > 1) {
    triggers.push(ApprovalTrigger.OTHER_AGENCY_FUNDING);
  }
  
  // BR03: Manual override
  if (range.override) {
    triggers.push(ApprovalTrigger.MANUAL_OVERRIDE);
  }
  
  return triggers;
};

export const rangeService = {
  // Calculate range from assessment
  calculateFromAssessment: async (assessmentId: string, assessmentData: any): Promise<IndicativeRange> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const weightings = getWeightingsFromStorage();
    const attributions = assessmentData.responses
      .filter((r: any) => r.attribution)
      .map((r: any) => r.attribution);
    
    const { minRange, maxRange } = calculateRange(attributions, weightings);
    
    const calculation: RangeCalculation = {
      id: `calc-${Date.now()}`,
      assessmentId,
      clientName: assessmentData.clientName,
      lifeStage: assessmentData.lifeStage,
      attributions: attributions.map((attr: any) => ({
        domain: attr.domain,
        rawScore: attr.score,
        weightedScore: attr.score * (weightings.find(w => w.domain === attr.domain)?.weight || 0),
        questions: [{
          questionId: attr.questionId,
          text: '',
          response: attr.score,
        }],
      })),
      minRange,
      maxRange,
      recommendedPackages: [],
      status: RangeStatus.CALCULATED,
      calculatedAt: new Date(),
    };
    
    const range: IndicativeRange = {
      id: `range-${Date.now()}`,
      assessmentId,
      clientId: assessmentData.clientId,
      clientName: assessmentData.clientName,
      calculation,
      approvalTriggers: [],
      requiresApproval: false,
      status: RangeStatus.CALCULATED,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    // Check approval triggers
    range.approvalTriggers = checkApprovalTriggers(range);
    range.requiresApproval = range.approvalTriggers.length > 0;
    
    if (range.requiresApproval) {
      range.status = RangeStatus.PENDING_APPROVAL;
    }
    
    const ranges = getRangesFromStorage();
    ranges.push(range);
    saveRangesToStorage(ranges);
    
    return range;
  },

  // Get range by ID
  getRangeById: async (id: string): Promise<IndicativeRange | null> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const ranges = getRangesFromStorage();
    return ranges.find(r => r.id === id) || null;
  },

  // Get ranges by assessment ID
  getRangesByAssessmentId: async (assessmentId: string): Promise<IndicativeRange[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const ranges = getRangesFromStorage();
    return ranges.filter(r => r.assessmentId === assessmentId);
  },

  // Override range
  overrideRange: async (rangeId: string, newMin: number, newMax: number, justification: string): Promise<IndicativeRange> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const ranges = getRangesFromStorage();
    const index = ranges.findIndex(r => r.id === rangeId);
    
    if (index === -1) throw new Error('Range not found');
    
    const range = ranges[index];
    if (!range) throw new Error('Range not found');
    
    range.override = {
      overriddenBy: 'Current User', // TODO: Get from auth context
      overriddenAt: new Date(),
      originalMin: range.calculation.minRange,
      originalMax: range.calculation.maxRange,
      newMin,
      newMax,
      justification,
    };
    range.status = RangeStatus.OVERRIDDEN;
    range.updatedAt = new Date();
    
    // Re-check approval triggers
    range.approvalTriggers = checkApprovalTriggers(range);
    range.requiresApproval = range.approvalTriggers.length > 0;
    
    if (range.requiresApproval) {
      range.status = RangeStatus.PENDING_APPROVAL;
    }
    
    saveRangesToStorage(ranges);
    return range;
  },

  // Update funder allocations
  updateFunderAllocations: async (rangeId: string, allocations: any[]): Promise<IndicativeRange> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const ranges = getRangesFromStorage();
    const index = ranges.findIndex(r => r.id === rangeId);
    
    if (index === -1) throw new Error('Range not found');
    
    const range = ranges[index];
    if (!range) throw new Error('Range not found');
    
    range.funderAllocations = allocations;
    range.updatedAt = new Date();
    
    // Re-check approval triggers
    range.approvalTriggers = checkApprovalTriggers(range);
    range.requiresApproval = range.approvalTriggers.length > 0;
    
    if (range.requiresApproval) {
      range.status = RangeStatus.PENDING_APPROVAL;
    }
    
    saveRangesToStorage(ranges);
    return range;
  },

  // Submit for approval
  submitForApproval: async (rangeId: string): Promise<IndicativeRange> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const ranges = getRangesFromStorage();
    const index = ranges.findIndex(r => r.id === rangeId);
    
    if (index === -1) throw new Error('Range not found');
    
    const range = ranges[index];
    if (!range) throw new Error('Range not found');
    
    range.status = RangeStatus.PENDING_APPROVAL;
    range.updatedAt = new Date();
    
    saveRangesToStorage(ranges);
    return range;
  },

  // Finalize range (no approval needed)
  finalizeRange: async (rangeId: string): Promise<IndicativeRange> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const ranges = getRangesFromStorage();
    const index = ranges.findIndex(r => r.id === rangeId);
    
    if (index === -1) throw new Error('Range not found');
    
    const range = ranges[index];
    if (!range) throw new Error('Range not found');
    
    range.status = RangeStatus.APPROVED;
    range.approvedBy = 'System'; // Auto-approved
    range.approvedAt = new Date();
    range.updatedAt = new Date();
    
    saveRangesToStorage(ranges);
    return range;
  },

  // Get all ranges
  getAllRanges: async (): Promise<IndicativeRange[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return getRangesFromStorage();
  },

  // Weighting rules management
  getWeightings: async (): Promise<WeightingRule[]> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return getWeightingsFromStorage();
  },

  updateWeightings: async (weightings: WeightingRule[]): Promise<WeightingRule[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    localStorage.setItem(WEIGHTINGS_KEY, JSON.stringify(weightings));
    return weightings;
  },
};
