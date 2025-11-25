/**
 * Calculate Range Page
 * Purpose: Calculate indicative funding ranges from assessment data
 * Design: Based on OBIR Design System
 */
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './CalculateRangePage.css';

export default function CalculateRangePage() {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const navigate = useNavigate();
  const [minRange, setMinRange] = useState('');
  const [maxRange, setMaxRange] = useState('');
  const [weightingRule, setWeightingRule] = useState('');
  const [override, setOverride] = useState('');
  const [justification, setJustification] = useState('');

  // Sample assessment data
  const assessmentData = {
    id: assessmentId || 'ASM-234567',
    client: 'John Doe',
    lifeStage: 'Young Adult',
    supportNeeds: 'High',
    fundingLevel: 'Level 2',
  };

  // Sample multi-funder allocation
  const funderAllocation = [
    { funder: 'Government', percentage: '60%', amount: '$51,000' },
    { funder: 'Non-Profit', percentage: '25%', amount: '$21,250' },
    { funder: 'Private', percentage: '15%', amount: '$12,750' },
  ];

  const handleSaveDraft = () => {
    alert('Range saved as draft');
  };

  const handleSubmit = () => {
    if (!minRange || !maxRange) {
      alert('Please enter both minimum and maximum ranges');
      return;
    }
    alert(`Range submitted: $${minRange} - $${maxRange}`);
    navigate('/indicative-ranges');
  };

  const handleCancel = () => {
    navigate('/indicative-ranges');
  };

  return (
    <div className="calculate-range-page">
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
            <h1 className="page-main-title">Calculate Indicative Range</h1>
            <p className="page-subtitle">
              Review assessment data and calculate funding ranges
            </p>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="form-content-wrapper">
        {/* Assessment Data Section */}
        <div className="section-card">
          <h2 className="section-title">Assessment Information</h2>
          <div className="data-row">
            <div className="data-item">
              <span className="data-label">Assessment ID</span>
              <span className="data-value">{assessmentData.id}</span>
            </div>
            <div className="data-item">
              <span className="data-label">Client Name</span>
              <span className="data-value">{assessmentData.client}</span>
            </div>
          </div>
          <div className="data-row">
            <div className="data-item">
              <span className="data-label">Life Stage</span>
              <span className="data-value">{assessmentData.lifeStage}</span>
            </div>
            <div className="data-item">
              <span className="data-label">Support Needs Level</span>
              <span className="data-value">{assessmentData.supportNeeds}</span>
            </div>
          </div>
          <div className="data-row">
            <div className="data-item">
              <span className="data-label">Funding Classification</span>
              <span className="data-value">{assessmentData.fundingLevel}</span>
            </div>
          </div>
        </div>

        {/* Range Calculation Section */}
        <div className="form-section">
          <h2 className="section-title">Range Calculation</h2>

          <div className="form-group">
            <label className="form-label">Weighting Rule</label>
            <select
              className="form-input"
              value={weightingRule}
              onChange={(e) => setWeightingRule(e.target.value)}
            >
              <option value="">Select a weighting rule</option>
              <option value="standard">Standard Formula (BR-IR-01)</option>
              <option value="enhanced">Enhanced Support (BR-IR-02)</option>
              <option value="specialized">Specialized Services (BR-IR-03)</option>
            </select>
            <p className="form-help-text">Select the weighting rule for range calculation</p>
          </div>

          <div className="form-group">
            <label className="form-label">Minimum Range ($)</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g., 85000"
              value={minRange}
              onChange={(e) => setMinRange(e.target.value)}
            />
            <p className="form-help-text">Minimum funding amount</p>
          </div>

          <div className="form-group">
            <label className="form-label">Maximum Range ($)</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g., 105000"
              value={maxRange}
              onChange={(e) => setMaxRange(e.target.value)}
            />
            <p className="form-help-text">Maximum funding amount</p>
          </div>

          {/* Range Display */}
          {minRange && maxRange && (
            <div className="range-display">
              <div className="range-box">
                <div className="range-label">Minimum Range</div>
                <div className="range-value">${parseInt(minRange).toLocaleString()}</div>
              </div>
              <div className="range-box">
                <div className="range-label">Maximum Range</div>
                <div className="range-value">${parseInt(maxRange).toLocaleString()}</div>
              </div>
            </div>
          )}
        </div>

        {/* Override Section */}
        <div className="form-section">
          <h2 className="section-title">Range Override (Optional)</h2>

          <div className="form-group">
            <label className="form-label">Override Amount ($)</label>
            <input
              type="number"
              className="form-input"
              placeholder="Leave blank if no override required"
              value={override}
              onChange={(e) => setOverride(e.target.value)}
            />
            <p className="form-help-text">Enter override amount if different from calculated range</p>
          </div>

          {override && (
            <div className="form-group">
              <label className="form-label">Justification for Override</label>
              <textarea
                className="form-textarea"
                placeholder="Please provide detailed justification for this override..."
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
              />
              <p className="form-help-text">Required when overriding calculated range</p>
            </div>
          )}
        </div>

        {/* Multi-Funder Allocation */}
        <div className="form-section">
          <h2 className="section-title">Multi-Funder Allocation</h2>
          <table className="multi-funder-table">
            <thead>
              <tr>
                <th>Funder</th>
                <th>Allocation %</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {funderAllocation.map((funder, index) => (
                <tr key={index}>
                  <td>{funder.funder}</td>
                  <td>{funder.percentage}</td>
                  <td>{funder.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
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
            <button className="btn-draft" onClick={handleSaveDraft} type="button">
              Save as Draft
            </button>
            <button className="btn-submit" onClick={handleSubmit} type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ marginRight: '6px' }}>
                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Submit for Approval
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
