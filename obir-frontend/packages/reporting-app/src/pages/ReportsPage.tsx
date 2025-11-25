/**
 * Reports & Analytics Page
 * Purpose: Display reports and analytics dashboards
 * Design: Based on OBIR Design System - Matches Range and Assessment List Pages
 */
import { useState } from 'react';
import './ReportsPage.css';

const ReportsPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('All Status');

  // Available reports
  const reportCards = [
    {
      id: 1,
      title: 'Assessment Summary',
      description: 'Overview of all assessments with key metrics and completion status',
      icon: '📊',
      category: 'Overview',
      lastUpdated: '2025-01-20',
    },
    {
      id: 2,
      title: 'Range Analytics',
      description: 'Detailed analysis of indicative ranges including approval rates',
      icon: '📈',
      category: 'Analytics',
      lastUpdated: '2025-01-20',
    },
    {
      id: 3,
      title: 'Funding Plans Report',
      description: 'Comprehensive report on funding plans and allocations',
      icon: '💰',
      category: 'Finance',
      lastUpdated: '2025-01-19',
    },
    {
      id: 4,
      title: 'Workflow Performance',
      description: 'SLA compliance and approval workflow metrics',
      icon: '⚙️',
      category: 'Operations',
      lastUpdated: '2025-01-19',
    },
    {
      id: 5,
      title: 'User Activity Log',
      description: 'Track user actions and system activity',
      icon: '👥',
      category: 'Audit',
      lastUpdated: '2025-01-20',
    },
    {
      id: 6,
      title: 'Compliance Dashboard',
      description: 'Regulatory compliance status and audit trail',
      icon: '✓',
      category: 'Compliance',
      lastUpdated: '2025-01-18',
    },
  ];

  // Scheduled reports
  const scheduledReports = [
    {
      id: 1,
      name: 'Weekly Assessment Summary',
      category: 'Assessment',
      period: 'Weekly - Every Monday',
      status: 'Scheduled',
      nextRun: '2025-01-27',
    },
    {
      id: 2,
      name: 'Monthly Financial Report',
      category: 'Finance',
      period: 'Monthly - 1st of Month',
      status: 'Available',
      nextRun: '2025-02-01',
    },
    {
      id: 3,
      name: 'Quarterly Compliance Report',
      category: 'Compliance',
      period: 'Quarterly',
      status: 'Available',
      nextRun: '2025-04-01',
    },
  ];

  // Filter reports based on search
  const filteredReports = scheduledReports.filter((report) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      report.name.toLowerCase().includes(searchLower) ||
      report.category.toLowerCase().includes(searchLower);

    const matchesCategory = categoryFilter === 'All Categories' || report.category === categoryFilter;
    const matchesStatus = statusFilter === 'All Status' || report.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Available':
        return 'status-available';
      case 'Scheduled':
        return 'status-scheduled';
      default:
        return 'status-available';
    }
  };

  return (
    <div className="reports-management">
      {/* Page Header */}
      <div className="reports-header">
        <div className="header-text">
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="page-subtitle">Access reports, dashboards, and analytics</p>
        </div>
      </div>

      {/* Available Reports Cards */}
      <div className="reports-grid">
        {reportCards.map((report) => (
          <div key={report.id} className="report-card">
            <div className="report-header">
              <div className="report-icon">{report.icon}</div>
              <h3 className="report-title">{report.title}</h3>
            </div>
            <p className="report-description">{report.description}</p>
            <div className="report-meta">
              <div>{report.category}</div>
              <div>Updated: {report.lastUpdated}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="search-filters-section">
        <div>
          <h2 className="search-section-title">Scheduled Reports</h2>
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
                placeholder="Search by Report Name or Category."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="search-filters">
              <select
                className="filter-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option>All Categories</option>
                <option>Assessment</option>
                <option>Finance</option>
                <option>Compliance</option>
                <option>Operations</option>
              </select>
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option>All Status</option>
                <option>Available</option>
                <option>Scheduled</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Reports Table */}
      <div className="reports-table-section">
        <h2 className="table-heading">Reports ({filteredReports.length})</h2>
        <div className="table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Report Name</th>
                <th>Category</th>
                <th>Frequency</th>
                <th>Status</th>
                <th>Next Run</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((report) => (
                <tr key={report.id}>
                  <td className="report-name">{report.name}</td>
                  <td className="report-category">{report.category}</td>
                  <td className="report-period">{report.period}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(report.status)}`}>
                      {report.status}
                    </span>
                  </td>
                  <td>{report.nextRun}</td>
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
                    <button className="action-btn" title="Download">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>Download</span>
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

export default ReportsPage;
