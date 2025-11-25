/**
 * Approve Range Page
 * Purpose: Approve or reject indicative funding ranges
 * Design: Based on OBIR Design System
 */
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './ApproveRangePage.css';

export default function ApproveRangePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [decision, setDecision] = useState<'approve' | 'reject' | 'return' | ''>('');
  const [comments, setComments] = useState('');

  // Sample range data
  const rangeData = {
    id: id || 'RNG-001',
    client: 'John Doe',
    minAmount: '$85,000',
    maxAmount: '$105,000',
    status: 'Pending Approval',
    createdDate: '2024-01-15',
  };

  const checks = [
    {
      rule: 'BR-IR-01',
      description: 'Max amount > $105,000',
      status: 'Pass',
    },
    {
      rule: 'BR-IR-02',
      description: 'Multi-funder allocation check',
      status: 'Pass',
    },
    {
      rule: 'BR-IR-03',
      description: 'Override justification present',
      status: 'Not Applicable',
    },
    {
      rule: 'BR-IR-04',
      description: 'Tier X classification verified',
      status: 'Pass',
    },
  ];

  const handleApprove = () => {
    if (!decision) {
      alert('Please select an approval decision');
      return;
    }
    alert(`Range ${decision}ed successfully`);
    navigate('/indicative-ranges');
  };

  const handleCancel = () => {
    navigate('/indicative-ranges');
  };

  return (
    <div className="approve-range-page">
      {/* Header */}
      <div className="page-header-section">
        <div className="page-header-wrapper">
          <button className="back-link" onClick={handleCancel} type="button">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M19 12H5M12 19l-7-7 7-7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back to Ranges
          </button>
          <div className="page-header-content">
            <h1 className="page-main-title">Approve Indicative Range</h1>
            <p className="page-subtitle">Review and approve funding range request</p>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="form-content-wrapper">
        {/* Range Summary */}
        <div className="summary-card">
          <div className="summary-content">
            <h2 className="summary-title">{rangeData.client}</h2>
            <div className="summary-details">
              <div className="summary-detail-item">
                <span className="summary-detail-label">Range ID</span>
                <span className="summary-detail-value">{rangeData.id}</span>
              </div>
              <div className="summary-detail-item">
                <span className="summary-detail-label">Min Amount</span>
                <span className="summary-detail-value">{rangeData.minAmount}</span>
              </div>
              <div className="summary-detail-item">
                <span className="summary-detail-label">Max Amount</span>
                <span className="summary-detail-value">{rangeData.maxAmount}</span>
              </div>
            </div>
          </div>
          <div className="summary-status">
            <span className="status-badge status-pending">{rangeData.status}</span>
          </div>
        </div>

        {/* Approval Checklist */}
        <div className="checklist-card">
          <h2 className="checklist-title">Approval Checklist</h2>
          {checks.map((check, index) => (
            <div key={index} className="checklist-item">
              <div className="checklist-check">✓</div>
              <div className="checklist-content">
                <p className="checklist-item-title">{check.rule}</p>
                <p className="checklist-item-description">{check.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Approval Form */}
        <div className="approval-form">
          <h2 className="form-title">Approval Decision</h2>

          <div className="form-group">
            <label className="form-label">Decision</label>
            <div className="radio-group">
              <label className="radio-item">
                <input
                  type="radio"
                  className="radio-input"
                  name="decision"
                  value="approve"
                  checked={decision === 'approve'}
                  onChange={(e) => setDecision(e.target.value as 'approve')}
                />
                <span className="radio-label">✓ Approve - Accept this range as submitted</span>
              </label>
              <label className="radio-item">
                <input
                  type="radio"
                  className="radio-input"
                  name="decision"
                  value="return"
                  checked={decision === 'return'}
                  onChange={(e) => setDecision(e.target.value as 'return')}
                />
                <span className="radio-label">↻ Return for Revision - Request changes and resubmission</span>
              </label>
              <label className="radio-item">
                <input
                  type="radio"
                  className="radio-input"
                  name="decision"
                  value="reject"
                  checked={decision === 'reject'}
                  onChange={(e) => setDecision(e.target.value as 'reject')}
                />
                <span className="radio-label">✗ Reject - Decline this range submission</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Comments / Justification</label>
            <textarea
              className="form-textarea"
              placeholder="Provide comments for your decision..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
            />
            <p className="form-help-text">
              {decision === 'return'
                ? 'Explain what changes are required'
                : decision === 'reject'
                ? 'Provide reasons for rejection'
                : 'Optional comments for approval'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="form-actions">
          <button className="btn-cancel" onClick={handleCancel} type="button">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ marginRight: '6px' }}>
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Cancel
          </button>
          <div style={{ display: 'flex', gap: '12px' }}>
            {decision === 'reject' && (
              <button className="btn-reject" onClick={handleApprove} type="button">
                Reject Range
              </button>
            )}
            {decision === 'return' && (
              <button className="btn-return" onClick={handleApprove} type="button">
                Return for Revision
              </button>
            )}
            {decision === 'approve' && (
              <button className="btn-approve" onClick={handleApprove} type="button">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ marginRight: '6px' }}>
                  <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Approve Range
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
