/**
 * Edit Funding Plan Page
 * Purpose: Edit existing funding plans
 * Design: Based on OBIR Design System - Matches Create Plan Page
 */
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './EditPlanPage.css';

export default function EditPlanPage() {
  const { id: planId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [planTitle, setPlanTitle] = useState('John Doe - FY2025 Funding Plan');
  const [clientName, setClientName] = useState('John Doe');
  const [fundingAmount, setFundingAmount] = useState('95000');
  const [startDate, setStartDate] = useState('2025-01-01');
  const [endDate, setEndDate] = useState('2025-12-31');
  const [description, setDescription] = useState('Comprehensive funding plan for comprehensive support services');

  // Mock plan data
  const planData = {
    id: planId || 'PLN-001',
    status: 'draft',
    createdDate: '2025-01-15',
  };

  const handleCancel = () => {
    navigate('/funding-plans');
  };

  const handleSaveDraft = () => {
    alert('Plan updated and saved as draft');
  };

  const handleSubmit = () => {
    if (!planTitle || !clientName || !fundingAmount) {
      alert('Please fill in required fields');
      return;
    }
    alert(`Plan "${planTitle}" submitted for approval`);
    navigate('/funding-plans');
  };

  return (
    <div className="edit-plan-page">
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
            Back to Plans
          </button>
          <div className="page-header-content">
            <h1 className="page-main-title">Edit Funding Plan</h1>
            <p className="page-subtitle">
              Update the funding plan details and allocations
            </p>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="form-content-wrapper">
        {/* Plan Information Section */}
        <div className="info-card">
          <h2 className="section-title">Plan Information</h2>
          <div className="info-row">
            <div className="info-item">
              <span className="info-label">Plan ID</span>
              <span className="info-value">{planData.id}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Status</span>
              <span className="info-value">{planData.status.charAt(0).toUpperCase() + planData.status.slice(1)}</span>
            </div>
          </div>
          <div className="info-row">
            <div className="info-item">
              <span className="info-label">Created Date</span>
              <span className="info-value">{planData.createdDate}</span>
            </div>
          </div>
        </div>

        {/* Plan Details Section */}
        <div className="form-section">
          <h2 className="section-title">Plan Details</h2>

          <div className="form-group">
            <label className="form-label">Plan Title *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., John Doe - FY2025 Funding Plan"
              value={planTitle}
              onChange={(e) => setPlanTitle(e.target.value)}
            />
            <p className="form-help-text">A descriptive title for this funding plan</p>
          </div>

          <div className="form-group">
            <label className="form-label">Client Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Enter client name"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
            />
            <p className="form-help-text">Name of the client for this plan</p>
          </div>

          <div className="form-group">
            <label className="form-label">Total Funding Amount *</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g., 95000"
              value={fundingAmount}
              onChange={(e) => setFundingAmount(e.target.value)}
            />
            <p className="form-help-text">Total funding amount for this plan</p>
          </div>

          <div className="form-group">
            <label className="form-label">Plan Start Date</label>
            <input
              type="date"
              className="form-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Plan End Date</label>
            <input
              type="date"
              className="form-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              placeholder="Add any additional notes or requirements for this plan..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <p className="form-help-text">Optional: Add any notes about this plan</p>
          </div>
        </div>

        {/* Budget Summary */}
        {fundingAmount && (
          <div className="form-section">
            <h2 className="section-title">Budget Summary</h2>
            <div className="budget-grid">
              <div className="budget-item">
                <div className="budget-label">Total Allocation</div>
                <div className="budget-value">${parseFloat(fundingAmount).toLocaleString()}</div>
              </div>
              <div className="budget-item">
                <div className="budget-label">Remaining Balance</div>
                <div className="budget-value">$0</div>
              </div>
              <div className="budget-item">
                <div className="budget-label">Allocation Status</div>
                <div className="budget-value">Complete</div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="form-actions">
          <button className="btn-cancel" onClick={handleCancel} type="button">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ marginRight: '6px' }}>
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Cancel
          </button>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn-draft" onClick={handleSaveDraft} type="button">
              Save as Draft
            </button>
            <button className="btn-submit" onClick={handleSubmit} type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ marginRight: '6px' }}>
                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Submit Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
