/**
 * Range Calculation View Component
 * Purpose: Display range calculation with attributions and actions
 */
import React, { useState } from 'react';
import { Card, Button, Badge } from 'shared-ui';
import { IndicativeRange, ApprovalTrigger, RangeStatus } from '../../types/range';
import OverrideModal from '../OverrideModal';
import './RangeCalculationView.css';

export interface RangeCalculationViewProps {
  range: IndicativeRange;
  onOverride: (newMin: number, newMax: number, justification: string) => void;
  onSubmitForApproval?: () => void;
  onFinalize?: () => void;
  readOnly?: boolean;
}

const RangeCalculationView: React.FC<RangeCalculationViewProps> = ({
  range,
  onOverride,
  onSubmitForApproval,
  onFinalize,
  readOnly = false,
}) => {
  const [showOverrideModal, setShowOverrideModal] = useState(false);

  const getStatusBadge = (status: RangeStatus) => {
    const variants: Record<RangeStatus, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
      [RangeStatus.PENDING]: 'default',
      [RangeStatus.CALCULATED]: 'primary',
      [RangeStatus.OVERRIDDEN]: 'warning',
      [RangeStatus.PENDING_APPROVAL]: 'warning',
      [RangeStatus.APPROVED]: 'success',
      [RangeStatus.REJECTED]: 'error',
    };
    
    return <Badge variant={variants[status]}>{status.replace('_', ' ').toUpperCase()}</Badge>;
  };

  const getTriggerLabel = (trigger: ApprovalTrigger) => {
    const labels: Record<ApprovalTrigger, string> = {
      [ApprovalTrigger.HIGH_RANGE]: 'High Range (>$105,000)',
      [ApprovalTrigger.OTHER_AGENCY_FUNDING]: 'Multi-Funder Allocation',
      [ApprovalTrigger.MANUAL_OVERRIDE]: 'Manual Override',
      [ApprovalTrigger.TIER_X]: 'Tier X Selected',
      [ApprovalTrigger.UPDATED_ASSESSMENT]: 'Updated Assessment',
    };
    return labels[trigger];
  };

  const effectiveMin = range.override?.newMin || range.calculation.minRange;
  const effectiveMax = range.override?.newMax || range.calculation.maxRange;

  return (
    <div className="range-calculation-view">
      <Card
        title={`Indicative Range for ${range.clientName}`}
        subtitle={`Life Stage: ${range.calculation.lifeStage}`}
      >
        <div className="range-header">
          <div className="range-status">{getStatusBadge(range.status)}</div>
          <div className="range-date">
            Calculated: {new Date(range.createdAt).toLocaleDateString()}
          </div>
        </div>

        <div className="range-amount-display">
          <div className="range-amount-label">Indicative Range</div>
          <div className="range-amount-value">
            ${effectiveMin.toLocaleString()} - ${effectiveMax.toLocaleString()}
          </div>
          {range.override && (
            <div className="range-override-indicator">
              <Badge variant="warning">Overridden</Badge>
              <span className="range-original">
                Original: ${range.override.originalMin.toLocaleString()} - $
                {range.override.originalMax.toLocaleString()}
              </span>
            </div>
          )}
        </div>

        {!readOnly && !range.override && (
          <div className="range-override-section">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowOverrideModal(true)}
            >
              Override Range
            </Button>
          </div>
        )}

        {range.override && (
          <Card variant="outlined" padding="small">
            <h4 className="override-title">Override Details</h4>
            <div className="override-details">
              <div className="override-detail-item">
                <span className="detail-label">Overridden By:</span>
                <span className="detail-value">{range.override.overriddenBy}</span>
              </div>
              <div className="override-detail-item">
                <span className="detail-label">Date:</span>
                <span className="detail-value">
                  {new Date(range.override.overriddenAt).toLocaleString()}
                </span>
              </div>
              <div className="override-detail-item">
                <span className="detail-label">Justification:</span>
                <span className="detail-value">{range.override.justification}</span>
              </div>
            </div>
          </Card>
        )}
      </Card>

      <Card title="Attribution Breakdown">
        <div className="attributions-list">
          {range.calculation.attributions.map((attr, index) => (
            <div key={index} className="attribution-item">
              <div className="attribution-header">
                <span className="attribution-domain">{attr.domain}</span>
                <span className="attribution-score">
                  Score: {attr.rawScore.toFixed(1)} (Weighted: {attr.weightedScore.toFixed(2)})
                </span>
              </div>
              <div className="attribution-questions">
                {attr.questions.map((q, qIndex) => (
                  <div key={qIndex} className="attribution-question">
                    <span className="question-text">{q.text || `Question ${q.questionId}`}</span>
                    <span className="question-response">{q.response}/7</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {range.approvalTriggers.length > 0 && (
        <Card title="Approval Required" variant="outlined">
          <div className="approval-triggers">
            <p className="triggers-intro">This range requires approval due to:</p>
            <ul className="triggers-list">
              {range.approvalTriggers.map((trigger, index) => (
                <li key={index}>
                  <Badge variant="warning" size="small">
                    {getTriggerLabel(trigger)}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      {!readOnly && (
        <div className="range-actions">
          {range.requiresApproval && onSubmitForApproval && (
            <Button variant="primary" onClick={onSubmitForApproval}>
              Submit for Approval
            </Button>
          )}
          {!range.requiresApproval && onFinalize && (
            <Button variant="primary" onClick={onFinalize}>
              Finalize Range
            </Button>
          )}
        </div>
      )}

      <OverrideModal
        isOpen={showOverrideModal}
        onClose={() => setShowOverrideModal(false)}
        onOverride={onOverride}
        currentMin={range.calculation.minRange}
        currentMax={range.calculation.maxRange}
      />
    </div>
  );
};

export default RangeCalculationView;
