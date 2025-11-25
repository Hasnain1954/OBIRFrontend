/**
 * Approval Decision Modal
 * Purpose: Approve, reject, or request changes for workflow items
 */
import React, { useState } from 'react';
import { Modal, Textarea, Button, Radio } from 'shared-ui';
import { WorkflowAction, ApprovalDecision } from '../../types/workflow';
import './ApprovalModal.css';

export interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (decision: ApprovalDecision) => void;
  itemType: string;
  clientName: string;
}

const ApprovalModal: React.FC<ApprovalModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  itemType,
  clientName,
}) => {
  const [action, setAction] = useState<WorkflowAction>(WorkflowAction.APPROVE);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!comment.trim()) {
      setError('Please provide a comment for your decision');
      return;
    }
    
    if (comment.trim().length < 10) {
      setError('Please provide a more detailed comment (minimum 10 characters)');
      return;
    }
    
    onSubmit({ action, comment });
    handleClose();
  };

  const handleClose = () => {
    setAction(WorkflowAction.APPROVE);
    setComment('');
    setError('');
    onClose();
  };

  const actionOptions = [
    { value: WorkflowAction.APPROVE, label: 'Approve' },
    { value: WorkflowAction.REJECT, label: 'Reject' },
    { value: WorkflowAction.REQUEST_CHANGES, label: 'Request Changes' },
  ];

  const getActionColor = () => {
    switch (action) {
      case WorkflowAction.APPROVE: return '#10b981';
      case WorkflowAction.REJECT: return '#ef4444';
      case WorkflowAction.REQUEST_CHANGES: return '#f59e0b';
      default: return '#6b7280';
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={`Review ${itemType} for ${clientName}`}
      size="medium"
    >
      <form onSubmit={handleSubmit} className="approval-form">
        <div className="approval-info">
          <p className="approval-info-text">
            Please review the details carefully before making your decision.
            Your comment will be visible to the submitter.
          </p>
        </div>

        <Radio
          name="decision"
          label="Decision"
          options={actionOptions}
          value={action}
          onChange={(value) => setAction(value as WorkflowAction)}
          orientation="vertical"
        />

        <div 
          className="action-indicator" 
          style={{ backgroundColor: getActionColor() }}
        >
          {action === WorkflowAction.APPROVE && 'This item will be approved and moved forward in the process.'}
          {action === WorkflowAction.REJECT && 'This item will be rejected and the submitter will be notified.'}
          {action === WorkflowAction.REQUEST_CHANGES && 'This item will be returned to the submitter for modifications.'}
        </div>

        <Textarea
          label="Comment / Justification"
          value={comment}
          onChange={(e) => {
            setComment(e.target.value);
            setError('');
          }}
          error={error}
          helperText="Provide clear feedback or reasoning for your decision"
          required
          rows={6}
          placeholder="Enter your comments here..."
        />

        <div className="approval-actions">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            variant={action === WorkflowAction.APPROVE ? 'primary' : action === WorkflowAction.REJECT ? 'danger' : 'secondary'}
          >
            Submit Decision
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ApprovalModal;
