/**
 * Reporting Service
 * Purpose: Mock reporting data and analytics (R1 - localStorage)
 */

import { WorkflowItem } from '../../../workflow-app/src/types/workflow';
import { AssessmentFormData } from '../../../assessment-app/src/types/assessment';
import { IndicativeRange } from '../../../range-app/src/types/range';

export interface ReportingData {
  totalAssessments: number;
  pendingApprovals: number;
  avgProcessingTime: number;
  completedThisMonth: number;
  assessmentsByLifeStage: { label: string; value: number }[];
  rangesByMonth: { label: string; value: number }[];
  approvalTrends: { label: string; value: number }[];
}

export const reportingService = {
  // Get dashboard statistics
  getDashboardStats: async (): Promise<ReportingData> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Get data from localStorage (from other modules)
    const assessments: AssessmentFormData[] = JSON.parse(
      localStorage.getItem('obir_assessments') || '[]'
    );
    const workflows: WorkflowItem[] = JSON.parse(
      localStorage.getItem('obir_workflow_items') || '[]'
    );
    const ranges: IndicativeRange[] = JSON.parse(
      localStorage.getItem('obir_ranges') || '[]'
    );
    
    // Calculate total assessments
    const totalAssessments = assessments.length;
    
    // Calculate pending approvals
    const pendingApprovals = workflows.filter(
      w => w.status === 'pending' || w.status === 'in_review'
    ).length;
    
    // Calculate average processing time (mock)
    const completedWorkflows = workflows.filter(w => w.reviewedAt);
    let avgProcessingTime = 0;
    if (completedWorkflows.length > 0) {
      const totalTime = completedWorkflows.reduce((sum, item) => {
        const submitted = new Date(item.submittedAt).getTime();
        const reviewed = item.reviewedAt ? new Date(item.reviewedAt).getTime() : submitted;
        return sum + (reviewed - submitted);
      }, 0);
      avgProcessingTime = totalTime / completedWorkflows.length / (1000 * 60 * 60 * 24); // Convert to days
    }
    
    // Calculate completed this month
    const currentMonth = new Date().getMonth();
    const completedThisMonth = assessments.filter(a => {
      if (!a.createdAt) return false;
      const createdMonth = new Date(a.createdAt).getMonth();
      return createdMonth === currentMonth && a.status === 'submitted';
    }).length;
    
    // Assessments by life stage
    const lifeStageMap: Record<string, number> = {};
    assessments.forEach(a => {
      if (a.lifeStage) {
        lifeStageMap[a.lifeStage] = (lifeStageMap[a.lifeStage] || 0) + 1;
      }
    });
    const assessmentsByLifeStage = Object.entries(lifeStageMap).map(([label, value]) => ({
      label: label.charAt(0).toUpperCase() + label.slice(1),
      value,
    }));
    
    // Ranges by month (last 6 months)
    const rangesByMonth = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - i));
      const month = date.toLocaleString('en-US', { month: 'short' });
      
      const count = ranges.filter(r => {
        const rangeDate = new Date(r.createdAt);
        return rangeDate.getMonth() === date.getMonth();
      }).length;
      
      return { label: month, value: count };
    });
    
    // Approval trends (last 6 months)
    const approvalTrends = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - i));
      const month = date.toLocaleString('en-US', { month: 'short' });
      
      const count = workflows.filter(w => {
        const workflowDate = new Date(w.submittedAt);
        return workflowDate.getMonth() === date.getMonth();
      }).length;
      
      return { label: month, value: count };
    });
    
    return {
      totalAssessments,
      pendingApprovals,
      avgProcessingTime: Math.round(avgProcessingTime * 10) / 10,
      completedThisMonth,
      assessmentsByLifeStage,
      rangesByMonth,
      approvalTrends,
    };
  },
  
  // Export all assessments
  exportAssessments: async () => {
    const assessments: AssessmentFormData[] = JSON.parse(
      localStorage.getItem('obir_assessments') || '[]'
    );
    return assessments.map(a => ({
      id: a.id,
      clientName: a.clientId,
      lifeStage: a.lifeStage,
      status: a.status,
      createdAt: a.createdAt ? new Date(a.createdAt).toLocaleDateString() : 'N/A',
      updatedAt: a.updatedAt ? new Date(a.updatedAt).toLocaleDateString() : 'N/A',
    }));
  },
  
  // Export all workflows
  exportWorkflows: async () => {
    const workflows: WorkflowItem[] = JSON.parse(
      localStorage.getItem('obir_workflow_items') || '[]'
    );
    return workflows.map(w => ({
      id: w.id,
      type: w.type,
      clientName: w.clientName,
      status: w.status,
      submittedBy: w.submittedBy,
      submittedAt: new Date(w.submittedAt).toLocaleDateString(),
      reviewedAt: w.reviewedAt ? new Date(w.reviewedAt).toLocaleDateString() : 'N/A',
      decision: w.decision || 'N/A',
    }));
  },
};
