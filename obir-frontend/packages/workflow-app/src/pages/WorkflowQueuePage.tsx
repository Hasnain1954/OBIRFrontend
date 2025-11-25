/**
 * Workflow Queue Page
 * Purpose: Display and manage approval queue for workflows
 * Design: Based on OBIR Design System - Matches Range and Assessment List Pages
 */
import { useState } from 'react';
import './WorkflowQueuePage.css';

const WorkflowQueuePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [statusFilter, setStatusFilter] = useState('All Status');

  // Mock data for demonstration
  const workflows = [
    {
      id: 'WF-001',
      type: 'Range Approval',
      requester: 'John Smith',
      priority: 'High',
      status: 'Pending',
      submittedDate: '2025-01-20',
      slaHours: 24,
      hoursElapsed: 18,
    },
    {
      id: 'WF-002',
      type: 'Plan Approval',
      requester: 'Jane Doe',
      priority: 'Medium',
      status: 'Pending',
      submittedDate: '2025-01-19',
      slaHours: 48,
      hoursElapsed: 36,
    },
    {
      id: 'WF-003',
      type: 'Override Approval',
      requester: 'Michael Brown',
      priority: 'High',
      status: 'Pending',
      submittedDate: '2025-01-18',
      slaHours: 24,
      hoursElapsed: 12,
    },
    {
      id: 'WF-004',
      type: 'Range Approval',
      requester: 'Emma Wilson',
      priority: 'Low',
      status: 'Approved',
      submittedDate: '2025-01-17',
      slaHours: 72,
      hoursElapsed: 48,
    },
  ];

  // Filter workflows based on search and filter criteria
  const filteredWorkflows = workflows.filter((workflow) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      workflow.id.toLowerCase().includes(searchLower) ||
      workflow.requester.toLowerCase().includes(searchLower) ||
      workflow.type.toLowerCase().includes(searchLower);

    const matchesType = typeFilter === 'All Types' || workflow.type === typeFilter;
    const matchesStatus = statusFilter === 'All Status' || workflow.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  const getPriorityClass = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'priority-high';
      case 'Medium':
        return 'priority-medium';
      case 'Low':
        return 'priority-low';
      default:
        return 'priority-low';
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'status-pending';
      case 'Approved':
        return 'status-approved';
      case 'Rejected':
        return 'status-rejected';
      default:
        return 'status-pending';
    }
  };

  const getSLAStatus = (hoursElapsed: number, slaHours: number) => {
    const percentage = (hoursElapsed / slaHours) * 100;
    if (percentage >= 90) return 'days-warning';
    return '';
  };

  return (
    <div className="workflow-management">
      {/* Page Header */}
      <div className="workflow-header">
        <div className="header-text">
          <h1 className="page-title">Approval Queue</h1>
          <p className="page-subtitle">Review and manage pending approvals</p>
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
            <p className="metric-label">Total Pending</p>
            <h3 className="metric-value">{workflows.filter((w) => w.status === 'Pending').length}</h3>
            <p className="metric-change">awaiting review</p>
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
            <p className="metric-label">High Priority</p>
            <h3 className="metric-value">{workflows.filter((w) => w.priority === 'High' && w.status === 'Pending').length}</h3>
            <p className="metric-change">require immediate action</p>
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
            <p className="metric-label">Approved</p>
            <h3 className="metric-value">{workflows.filter((w) => w.status === 'Approved').length}</h3>
            <p className="metric-change">completed</p>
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
            <p className="metric-label">Rejected</p>
            <h3 className="metric-value">{workflows.filter((w) => w.status === 'Rejected').length}</h3>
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
                placeholder="Search by Workflow ID, Requester, or Type."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="search-filters">
              <select
                className="filter-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option>All Types</option>
                <option>Range Approval</option>
                <option>Plan Approval</option>
                <option>Override Approval</option>
              </select>
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option>All Status</option>
                <option>Pending</option>
                <option>Approved</option>
                <option>Rejected</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Workflow Table */}
      <div className="workflow-table-section">
        <h2 className="table-heading">Workflows ({filteredWorkflows.length})</h2>
        <div className="table-wrapper">
          <table className="workflow-table">
            <thead>
              <tr>
                <th>Workflow ID</th>
                <th>Type</th>
                <th>Requester</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Submitted Date</th>
                <th>SLA Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredWorkflows.map((workflow) => (
                <tr key={workflow.id}>
                  <td className="workflow-id">{workflow.id}</td>
                  <td className="workflow-type">{workflow.type}</td>
                  <td className="workflow-requester">{workflow.requester}</td>
                  <td>
                    <span className={`priority-badge ${getPriorityClass(workflow.priority)}`}>
                      {workflow.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusClass(workflow.status)}`}>
                      {workflow.status}
                    </span>
                  </td>
                  <td>{workflow.submittedDate}</td>
                  <td className="sla-time">
                    <span className={getSLAStatus(workflow.hoursElapsed, workflow.slaHours)}>
                      {workflow.hoursElapsed}h / {workflow.slaHours}h
                    </span>
                  </td>
                  <td className="actions">
                    <button className="action-btn" title="Review">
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
                    <button className="action-btn" title="Approve">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      <span>Approve</span>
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

export default WorkflowQueuePage;
