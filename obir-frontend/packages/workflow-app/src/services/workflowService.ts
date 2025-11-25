/**
 * Mock Workflow Service
 * Purpose: Simulate workflow/approval management (R1 - no backend)
 */
import { WorkflowItem, WorkflowStatus, WorkflowAction, WorkflowItemType, ApprovalDecision } from '../types/workflow';

const STORAGE_KEY = 'obir_workflow_items';

const getWorkflowItemsFromStorage = (): WorkflowItem[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveWorkflowItemsToStorage = (items: WorkflowItem[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

export const workflowService = {
  // Get all workflow items
  getWorkflowItems: async (filters?: any): Promise<WorkflowItem[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    let items = getWorkflowItemsFromStorage();
    
    if (filters) {
      if (filters.status) {
        items = items.filter(item => item.status === filters.status);
      }
      if (filters.type) {
        items = items.filter(item => item.type === filters.type);
      }
      if (filters.priority) {
        items = items.filter(item => item.priority === filters.priority);
      }
    }
    
    return items.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  },

  // Get workflow item by ID
  getWorkflowItemById: async (id: string): Promise<WorkflowItem | null> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const items = getWorkflowItemsFromStorage();
    return items.find(item => item.id === id) || null;
  },

  // Create workflow item (from range/plan submission)
  createWorkflowItem: async (itemData: Partial<WorkflowItem>): Promise<WorkflowItem> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const newItem: WorkflowItem = {
      id: `workflow-${Date.now()}`,
      type: itemData.type || WorkflowItemType.RANGE,
      itemId: itemData.itemId || '',
      clientName: itemData.clientName || '',
      submittedBy: itemData.submittedBy || 'Current User',
      submittedAt: new Date(),
      status: WorkflowStatus.PENDING,
      priority: itemData.priority || 'normal',
      triggers: itemData.triggers || [],
      comments: [],
      timeline: [{
        id: `timeline-${Date.now()}`,
        action: 'Submitted for approval',
        performedBy: itemData.submittedBy || 'Current User',
        performedAt: new Date(),
      }],
      metadata: itemData.metadata || {},
    };
    
    const items = getWorkflowItemsFromStorage();
    items.push(newItem);
    saveWorkflowItemsToStorage(items);
    
    return newItem;
  },

  // Process approval decision
  processDecision: async (workflowId: string, decision: ApprovalDecision): Promise<WorkflowItem> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const items = getWorkflowItemsFromStorage();
    const index = items.findIndex(item => item.id === workflowId);
    
    if (index === -1) throw new Error('Workflow item not found');
    
    const item = items[index];
    if (!item) throw new Error('Workflow item not found');
    
    // Update status based on action
    if (decision.action === WorkflowAction.APPROVE) {
      item.status = WorkflowStatus.APPROVED;
    } else if (decision.action === WorkflowAction.REJECT) {
      item.status = WorkflowStatus.REJECTED;
    } else if (decision.action === WorkflowAction.REQUEST_CHANGES) {
      item.status = WorkflowStatus.RETURNED;
    }
    
    item.decision = decision.action;
    item.decisionReason = decision.comment;
    item.reviewedBy = 'Current User'; // TODO: Get from auth context
    item.reviewedAt = new Date();
    
    // Add comment
    if (decision.comment) {
      item.comments.push({
        id: `comment-${Date.now()}`,
        authorId: 'current-user',
        authorName: 'Current User',
        content: decision.comment,
        createdAt: new Date(),
      });
    }
    
    // Add timeline event
    item.timeline.push({
      id: `timeline-${Date.now()}`,
      action: decision.action === WorkflowAction.APPROVE ? 'Approved' : 
              decision.action === WorkflowAction.REJECT ? 'Rejected' : 'Changes Requested',
      performedBy: 'Current User',
      performedAt: new Date(),
      comment: decision.comment,
    });
    
    saveWorkflowItemsToStorage(items);
    return item;
  },

  // Add comment to workflow item
  addComment: async (workflowId: string, comment: string): Promise<WorkflowItem> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const items = getWorkflowItemsFromStorage();
    const index = items.findIndex(item => item.id === workflowId);
    
    if (index === -1) throw new Error('Workflow item not found');
    
    const item = items[index];
    if (!item) throw new Error('Workflow item not found');
    
    item.comments.push({
      id: `comment-${Date.now()}`,
      authorId: 'current-user',
      authorName: 'Current User',
      content: comment,
      createdAt: new Date(),
    });
    
    item.timeline.push({
      id: `timeline-${Date.now()}`,
      action: 'Comment added',
      performedBy: 'Current User',
      performedAt: new Date(),
      comment,
    });
    
    saveWorkflowItemsToStorage(items);
    return item;
  },

  // Assign workflow item
  assignWorkflowItem: async (workflowId: string, assignee: string): Promise<WorkflowItem> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const items = getWorkflowItemsFromStorage();
    const index = items.findIndex(item => item.id === workflowId);
    
    if (index === -1) throw new Error('Workflow item not found');
    
    const item = items[index];
    if (!item) throw new Error('Workflow item not found');
    
    item.assignedTo = assignee;
    item.status = WorkflowStatus.IN_REVIEW;
    
    item.timeline.push({
      id: `timeline-${Date.now()}`,
      action: 'Assigned',
      performedBy: 'Current User',
      performedAt: new Date(),
      metadata: { assignedTo: assignee },
    });
    
    saveWorkflowItemsToStorage(items);
    return item;
  },

  // Get workflow statistics
  getWorkflowStats: async (): Promise<any> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const items = getWorkflowItemsFromStorage();
    
    const pending = items.filter(i => i.status === WorkflowStatus.PENDING).length;
    const inReview = items.filter(i => i.status === WorkflowStatus.IN_REVIEW).length;
    const approved = items.filter(i => i.status === WorkflowStatus.APPROVED).length;
    const rejected = items.filter(i => i.status === WorkflowStatus.REJECTED).length;
    
    // Calculate average review time
    const reviewedItems = items.filter(i => i.reviewedAt);
    let avgReviewTime = 0;
    if (reviewedItems.length > 0) {
      const totalTime = reviewedItems.reduce((sum, item) => {
        const submitted = new Date(item.submittedAt).getTime();
        const reviewed = item.reviewedAt ? new Date(item.reviewedAt).getTime() : submitted;
        return sum + (reviewed - submitted);
      }, 0);
      avgReviewTime = totalTime / reviewedItems.length / (1000 * 60 * 60); // Convert to hours
    }
    
    return {
      totalPending: pending,
      totalInReview: inReview,
      totalApproved: approved,
      totalRejected: rejected,
      averageReviewTime: Math.round(avgReviewTime * 10) / 10,
    };
  },
};
