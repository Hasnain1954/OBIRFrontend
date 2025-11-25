/**
 * Mock Plan Service
 * Purpose: Support plan management (R1 - localStorage)
 */
import { Plan, PlanStatus, LineItem, LineItemFormData } from '../types/plan';
import { IndicativeRange } from '../../../range-app/src/types/range';

const PLANS_KEY = 'obir_plans';

const getPlansFromStorage = (): Plan[] => {
  const data = localStorage.getItem(PLANS_KEY);
  return data ? JSON.parse(data) : [];
};

const savePlansToStorage = (plans: Plan[]) => {
  localStorage.setItem(PLANS_KEY, JSON.stringify(plans));
};

const calculateBudgets = (lineItems: LineItem[], totalBudget: number) => {
  const allocatedBudget = lineItems.reduce((sum, item) => sum + item.totalCost, 0);
  const remainingBudget = totalBudget - allocatedBudget;
  return { allocatedBudget, remainingBudget };
};

export const planService = {
  // Get all plans
  getPlans: async (filters?: any): Promise<Plan[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    let plans = getPlansFromStorage();
    
    if (filters?.status) {
      plans = plans.filter(p => p.status === filters.status);
    }
    if (filters?.clientId) {
      plans = plans.filter(p => p.clientId === filters.clientId);
    }
    
    return plans.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  // Get plan by ID
  getPlanById: async (id: string): Promise<Plan | null> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const plans = getPlansFromStorage();
    return plans.find(p => p.id === id) || null;
  },

  // Create plan from approved range
  createPlanFromRange: async (rangeId: string): Promise<Plan> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Get range data
    const ranges: IndicativeRange[] = JSON.parse(
      localStorage.getItem('obir_ranges') || '[]'
    );
    const range = ranges.find(r => r.id === rangeId);
    
    if (!range) throw new Error('Range not found');
    
    const newPlan: Plan = {
      id: `plan-${Date.now()}`,
      rangeId,
      clientId: range.assessmentId,
      clientName: 'Client Name', // TODO: Get from assessment
      status: PlanStatus.DRAFT,
      version: 1,
      totalBudget: range.calculation.maxRange,
      allocatedBudget: 0,
      remainingBudget: range.calculation.maxRange,
      lineItems: [],
      sharedWithProviders: [],
      createdBy: 'Current User',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    const plans = getPlansFromStorage();
    plans.push(newPlan);
    savePlansToStorage(plans);
    
    return newPlan;
  },

  // Add line item to plan
  addLineItem: async (planId: string, itemData: LineItemFormData): Promise<Plan> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const plans = getPlansFromStorage();
    const index = plans.findIndex(p => p.id === planId);
    
    if (index === -1) throw new Error('Plan not found');
    
    const plan = plans[index];
    if (!plan) throw new Error('Plan not found');
    
    if (plan.status !== PlanStatus.DRAFT) {
      throw new Error('Can only edit plans in DRAFT status');
    }
    
    const totalCost = itemData.quantity * itemData.unitCost;
    
    const newItem: LineItem = {
      id: `item-${Date.now()}`,
      ...itemData,
      totalCost,
    };
    
    plan.lineItems.push(newItem);
    const budgets = calculateBudgets(plan.lineItems, plan.totalBudget);
    plan.allocatedBudget = budgets.allocatedBudget;
    plan.remainingBudget = budgets.remainingBudget;
    plan.updatedAt = new Date();
    
    savePlansToStorage(plans);
    return plan;
  },

  // Update line item
  updateLineItem: async (planId: string, itemId: string, itemData: Partial<LineItemFormData>): Promise<Plan> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const plans = getPlansFromStorage();
    const planIndex = plans.findIndex(p => p.id === planId);
    
    if (planIndex === -1) throw new Error('Plan not found');
    
    const plan = plans[planIndex];
    if (!plan) throw new Error('Plan not found');
    
    if (plan.status !== PlanStatus.DRAFT) {
      throw new Error('Can only edit plans in DRAFT status');
    }
    
    const itemIndex = plan.lineItems.findIndex(i => i.id === itemId);
    if (itemIndex === -1) throw new Error('Line item not found');
    
    const item = plan.lineItems[itemIndex];
    if (!item) throw new Error('Line item not found');
    
    const updated = {
      ...item,
      ...itemData,
    };
    
    updated.totalCost = updated.quantity * updated.unitCost;
    plan.lineItems[itemIndex] = updated;
    
    const budgets = calculateBudgets(plan.lineItems, plan.totalBudget);
    plan.allocatedBudget = budgets.allocatedBudget;
    plan.remainingBudget = budgets.remainingBudget;
    plan.updatedAt = new Date();
    
    savePlansToStorage(plans);
    return plan;
  },

  // Delete line item
  deleteLineItem: async (planId: string, itemId: string): Promise<Plan> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const plans = getPlansFromStorage();
    const index = plans.findIndex(p => p.id === planId);
    
    if (index === -1) throw new Error('Plan not found');
    
    const plan = plans[index];
    if (!plan) throw new Error('Plan not found');
    
    if (plan.status !== PlanStatus.DRAFT) {
      throw new Error('Can only edit plans in DRAFT status');
    }
    
    plan.lineItems = plan.lineItems.filter(i => i.id !== itemId);
    
    const budgets = calculateBudgets(plan.lineItems, plan.totalBudget);
    plan.allocatedBudget = budgets.allocatedBudget;
    plan.remainingBudget = budgets.remainingBudget;
    plan.updatedAt = new Date();
    
    savePlansToStorage(plans);
    return plan;
  },

  // Share plan with providers
  shareWithProviders: async (planId: string, providerIds: string[]): Promise<Plan> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const plans = getPlansFromStorage();
    const index = plans.findIndex(p => p.id === planId);
    
    if (index === -1) throw new Error('Plan not found');
    
    const plan = plans[index];
    if (!plan) throw new Error('Plan not found');
    
    plan.sharedWithProviders = providerIds;
    plan.updatedAt = new Date();
    
    savePlansToStorage(plans);
    return plan;
  },

  // Submit plan for approval
  submitPlanForApproval: async (planId: string): Promise<Plan> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const plans = getPlansFromStorage();
    const index = plans.findIndex(p => p.id === planId);
    
    if (index === -1) throw new Error('Plan not found');
    
    const plan = plans[index];
    if (!plan) throw new Error('Plan not found');
    
    if (plan.lineItems.length === 0) {
      throw new Error('Cannot submit plan with no line items');
    }
    
    if (plan.allocatedBudget > plan.totalBudget) {
      throw new Error('Allocated budget exceeds total budget');
    }
    
    plan.status = PlanStatus.PENDING_APPROVAL;
    plan.updatedAt = new Date();
    
    savePlansToStorage(plans);
    
    // TODO: Create workflow item for approval (would integrate with workflow-app)
    
    return plan;
  },

  // Create new version of plan
  createPlanVersion: async (planId: string): Promise<Plan> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const plans = getPlansFromStorage();
    const originalPlan = plans.find(p => p.id === planId);
    
    if (!originalPlan) throw new Error('Plan not found');
    
    const newVersion: Plan = {
      ...originalPlan,
      id: `plan-${Date.now()}`,
      version: originalPlan.version + 1,
      status: PlanStatus.DRAFT,
      createdAt: new Date(),
      updatedAt: new Date(),
      approvedAt: undefined,
      approvedBy: undefined,
    };
    
    plans.push(newVersion);
    savePlansToStorage(plans);
    
    return newVersion;
  },
};
