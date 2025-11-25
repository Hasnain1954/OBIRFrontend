/**
 * Range List Page
 * Purpose: View and manage all indicative ranges
 * Design: Based on OBIR Design System
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './RangeListPage.css';

export default function RangeListPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [amountRangeFilter, setAmountRangeFilter] = useState('All Amounts');

  // Sample range data
  const ranges = [
    {
      id: 'RNG-001',
      client: 'John Doe',
      amount: '$85,000 - $105,000',
      status: 'Pending Approval',
      createdDate: '2024-01-15',
      daysOpen: 5,
    },
    {
      id: 'RNG-002',
      client: 'Sarah Williams',
      amount: '$60,000 - $80,000',
      status: 'Approved',
      createdDate: '2024-01-10',
      daysOpen: 10,
    },
    {
      id: 'RNG-003',
      client: 'Michael Chen',
      amount: '$120,000+',
      status: 'Rejected',
      createdDate: '2024-01-05',
      daysOpen: 15,
    },
    {
      id: 'RNG-004',
      client: 'Emma Johnson',
      amount: '$50,000 - $70,000',
      status: 'Draft',
      createdDate: '2024-01-12',
      daysOpen: 8,
    },
    {
      id: 'RNG-005',
      client: 'Robert Taylor',
      amount: '$95,000 - $115,000',
      status: 'Pending Approval',
      createdDate: '2024-01-14',
      daysOpen: 3,
    },
  ];

  // Filter ranges based on search and filter criteria
  const filteredRanges = ranges.filter((range) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      range.id.toLowerCase().includes(searchLower) ||
      range.client.toLowerCase().includes(searchLower);

    const matchesStatus = statusFilter === 'All Status' || range.status === statusFilter;
    const matchesAmount = amountRangeFilter === 'All Amounts' || range.amount === amountRangeFilter;

    return matchesSearch && matchesStatus && matchesAmount;
  });

  return (
    <div className="range-management">
      {/* Page Header */}
      <div className="range-header">
        <div className="header-text">
          <h1 className="page-title">Indicative Ranges</h1>
          <p className="page-subtitle">Review and manage indicative funding ranges</p>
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
            Export Ranges
          </button>
          <Link to="/indicative-ranges/calculate" className="btn-submit">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 5v14M5 12h14"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Create Range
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
            <p className="metric-label">Total Ranges</p>
            <h3 className="metric-value">{ranges.length}</h3>
            <p className="metric-change">All ranges</p>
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
              {ranges.filter((r) => r.status === 'Pending Approval').length}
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
            <p className="metric-label">Approved Ranges</p>
            <h3 className="metric-value">{ranges.filter((r) => r.status === 'Approved').length}</h3>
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
            <p className="metric-label">Rejected Ranges</p>
            <h3 className="metric-value">{ranges.filter((r) => r.status === 'Rejected').length}</h3>
            <p className="metric-change">needs revision</p>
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
                placeholder="Search by Range ID or Client Name."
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
                <option>Rejected</option>
              </select>
              <select
                className="filter-select"
                value={amountRangeFilter}
                onChange={(e) => setAmountRangeFilter(e.target.value)}
              >
                <option>All Amounts</option>
                <option>$50,000 - $70,000</option>
                <option>$60,000 - $80,000</option>
                <option>$85,000 - $105,000</option>
                <option>$95,000 - $115,000</option>
                <option>$120,000+</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Ranges Table */}
      <div className="ranges-table-section">
        <h2 className="table-heading">Ranges ({filteredRanges.length})</h2>
        <div className="table-wrapper">
          <table className="ranges-table">
            <thead>
              <tr>
                <th>Range ID</th>
                <th>Client</th>
                <th>Amount Range</th>
                <th>Status</th>
                <th>Created Date</th>
                <th>Days Open</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRanges.map((range) => (
                <tr key={range.id}>
                  <td className="range-id">{range.id}</td>
                  <td className="client-name">{range.client}</td>
                  <td className="amount-range">{range.amount}</td>
                  <td>
                    <span
                      className={`status-badge status-${
                        range.status === 'Pending Approval'
                          ? 'pending'
                          : range.status === 'Approved'
                          ? 'approved'
                          : range.status === 'Rejected'
                          ? 'rejected'
                          : 'draft'
                      }`}
                    >
                      {range.status}
                    </span>
                  </td>
                  <td>{range.createdDate}</td>
                  <td className="days-open">
                    <span className={range.daysOpen > 10 ? 'days-warning' : ''}>
                      {range.daysOpen} days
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
                    <button className="action-btn" title="Add">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      <span>Add</span>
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
}
