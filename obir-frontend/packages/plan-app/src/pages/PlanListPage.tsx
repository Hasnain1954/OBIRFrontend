/**
 * Funding Plans List Page
 * Purpose: Display all funding plans with filtering and actions
 * Design: Based on OBIR Design System - Matches Range and Assessment List Pages
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './PlanListPage.css';

const PlanListPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');

  // Mock data for demonstration
  const plans = [
    {
      id: 'PLN-001',
      clientName: 'John Doe',
      fundingAmount: '$85,000 - $105,000',
      status: 'Draft',
      createdDate: '2025-01-15',
      daysOpen: 5,
    },
    {
      id: 'PLN-002',
      clientName: 'Jane Smith',
      fundingAmount: '$120,000 - $150,000',
      status: 'Pending Approval',
      createdDate: '2025-01-10',
      daysOpen: 10,
    },
    {
      id: 'PLN-003',
      clientName: 'Michael Brown',
      fundingAmount: '$95,000 - $115,000',
      status: 'Approved',
      createdDate: '2025-01-05',
      daysOpen: 15,
    },
  ];

  // Filter plans based on search and filter criteria
  const filteredPlans = plans.filter((plan) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      plan.id.toLowerCase().includes(searchLower) ||
      plan.clientName.toLowerCase().includes(searchLower);

    const matchesStatus = statusFilter === 'All Status' || plan.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="plan-management">
      {/* Page Header */}
      <div className="plan-header">
        <div className="header-text">
          <h1 className="page-title">Funding Plans</h1>
          <p className="page-subtitle">Create and manage funding plans for clients</p>
        </div>
        <div className="header-actions">
          <button className="btn-export">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Export Plans
          </button>
          <Link to="/funding-plans/create" className="btn-submit">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 5v14M5 12h14"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Create Plan
          </Link>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon metric-icon--blue">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="metric-content">
            <p className="metric-label">Total Plans</p>
            <h3 className="metric-value">{plans.length}</h3>
            <p className="metric-change">All plans</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon metric-icon--orange">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="metric-content">
            <p className="metric-label">Pending Approval</p>
            <h3 className="metric-value">
              {plans.filter((p) => p.status === 'Pending Approval').length}
            </h3>
            <p className="metric-change">awaiting review</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon metric-icon--purple">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
              <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div className="metric-content">
            <p className="metric-label">Approved Plans</p>
            <h3 className="metric-value">{plans.filter((p) => p.status === 'Approved').length}</h3>
            <p className="metric-change">active</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon metric-icon--red">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="metric-content">
            <p className="metric-label">Draft Plans</p>
            <h3 className="metric-value">{plans.filter((p) => p.status === 'Draft').length}</h3>
            <p className="metric-change">incomplete</p>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="search-filters-section">
        <div>
          <h2 className="search-section-title">Search & Filters</h2>
          <div className="search-filters-wrapper">
            <div className="search-input-wrapper">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  stroke="#627084"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <input
                type="text"
                className="search-input"
                placeholder="Search by Plan ID or Client Name."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="search-filters">
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option>All Status</option>
                <option>Draft</option>
                <option>Pending Approval</option>
                <option>Approved</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Plans Table */}
      <div className="plans-table-section">
        <h2 className="table-heading">Plans ({filteredPlans.length})</h2>
        <div className="table-wrapper">
          <table className="plans-table">
            <thead>
              <tr>
                <th>Plan ID</th>
                <th>Client Name</th>
                <th>Funding Amount</th>
                <th>Status</th>
                <th>Created Date</th>
                <th>Days Open</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlans.map((plan) => (
                <tr key={plan.id}>
                  <td className="plan-id">{plan.id}</td>
                  <td className="client-name">{plan.clientName}</td>
                  <td className="funding-amount">{plan.fundingAmount}</td>
                  <td>
                    <span
                      className={`status-badge status-${
                        plan.status === 'Pending Approval'
                          ? 'pending'
                          : plan.status === 'Approved'
                          ? 'approved'
                          : 'draft'
                      }`}
                    >
                      {plan.status}
                    </span>
                  </td>
                  <td>{plan.createdDate}</td>
                  <td className="days-open">
                    <span className={plan.daysOpen > 10 ? 'days-warning' : ''}>
                      {plan.daysOpen} days
                    </span>
                  </td>
                  <td className="actions">
                    <button className="action-btn" title="View">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                        <path
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                      </svg>
                    </button>
                    <button className="action-btn" title="Edit">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      <span>Edit</span>
                    </button>
                    <button className="action-btn" title="More">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="5" r="1" fill="currentColor" />
                        <circle cx="12" cy="12" r="1" fill="currentColor" />
                        <circle cx="12" cy="19" r="1" fill="currentColor" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PlanListPage;
