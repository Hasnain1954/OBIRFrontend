/**
 * Assessment List Page
 * Purpose: View and manage all assessments
 * Design: Based on Figma design with Assessment Management layout
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './AssessmentListPage.css';

export default function AssessmentListPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [severityFilter, setSeverityFilter] = useState('All Priority');

  // Sample assessment data
  const assessments = [
    {
      id: 'ASM-234567',
      title: 'Initial assessment for support planning',
      participant: 'Sarah Williams',
      priority: 'Medium',
      status: 'New',
      assignee: 'Unassigned',
      daysOpen: 3,
    },
    {
      id: 'ASM-234568',
      title: 'Annual review assessment',
      participant: 'John Smith',
      priority: 'Low',
      status: 'Assigned',
      assignee: 'Michael Chen',
      daysOpen: 5,
    },
    {
      id: 'ASM-234569',
      title: 'Urgent support needs assessment',
      participant: 'Emma Johnson',
      priority: 'High',
      status: 'In Progress',
      assignee: 'Sarah Johnson',
      daysOpen: 8,
    },
    {
      id: 'ASM-234570',
      title: 'Transition planning assessment',
      participant: 'Anonymous',
      priority: 'High',
      status: 'Under Review',
      assignee: 'Emily Davis',
      daysOpen: 11,
    },
    {
      id: 'ASM-234571',
      title: 'Support coordination assessment',
      participant: 'Robert Taylor',
      priority: 'Medium',
      status: 'Completed',
      assignee: 'Lisa Anderson',
      daysOpen: 15,
    },
  ];

  // Filter assessments based on search and filter criteria
  const filteredAssessments = assessments.filter((assessment) => {
    // Search filter - checks ID, title, and participant
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || 
      assessment.id.toLowerCase().includes(searchLower) ||
      assessment.title.toLowerCase().includes(searchLower) ||
      assessment.participant.toLowerCase().includes(searchLower);

    // Status filter
    const matchesStatus = statusFilter === 'All Status' || assessment.status === statusFilter;

    // Priority filter
    const matchesPriority = severityFilter === 'All Priority' || assessment.priority === severityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="assessment-management">
      {/* Page Header */}
      <div className="assessment-header">
        <div className="header-text">
          <h1 className="page-title">Assessment Management</h1>
          <p className="page-subtitle">Monitor and manage Patients with Assessments</p>
        </div>
        <div className="header-actions">
          <button className="btn-export">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Export Assessments
          </button>
          <Link to="/assessments/new" className="btn-submit">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Submit Assessment
          </Link>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon metric-icon--blue">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="metric-content">
            <p className="metric-label">Total Assessments</p>
            <h3 className="metric-value">156</h3>
            <p className="metric-change">+12 this week</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon metric-icon--orange">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="metric-content">
            <p className="metric-label">Active / Investigating</p>
            <h3 className="metric-value">23</h3>
            <p className="metric-change">5 urgent</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon metric-icon--purple">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="metric-content">
            <p className="metric-label">Avg Completion Time</p>
            <h3 className="metric-value">14.5</h3>
            <p className="metric-change">days</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon metric-icon--red">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="metric-content">
            <p className="metric-label">Urgent Assessments</p>
            <h3 className="metric-value">7</h3>
            <p className="metric-change">requires attention</p>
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
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="#627084" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <input
                type="text"
                className="search-input"
                placeholder="Search by Assessment ID or Name."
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
                <option>New</option>
                <option>Assigned</option>
                <option>In Progress</option>
                <option>Under Review</option>
                <option>Completed</option>
              </select>
              <select 
                className="filter-select"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
              >
                <option>All Priority</option>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Assessments Table */}
      <div className="assessments-table-section">
        <h2 className="table-heading">Assessments ({filteredAssessments.length})</h2>
        <div className="table-wrapper">
          <table className="assessments-table">
            <thead>
              <tr>
                <th>Case ID</th>
                <th>Title</th>
                <th>Participant</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assignee</th>
                <th>Days Open</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssessments.map((assessment) => (
                <tr key={assessment.id}>
                  <td className="case-id">{assessment.id}</td>
                  <td className="title">{assessment.title}</td>
                  <td className="participant">{assessment.participant}</td>
                  <td>
                    <span className={`priority-badge priority-${assessment.priority.toLowerCase()}`}>
                      {assessment.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge status-${assessment.status.toLowerCase().replace(' ', '-')}`}>
                      {assessment.status}
                    </span>
                  </td>
                  <td className="assignee">{assessment.assignee}</td>
                  <td className="days-open">
                    <span className={assessment.daysOpen > 10 ? 'days-warning' : ''}>
                      {assessment.daysOpen} days
                    </span>
                  </td>
                  <td className="actions">
                    <button className="action-btn" title="View">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" stroke="currentColor" strokeWidth="2"/>
                        <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" stroke="currentColor" strokeWidth="2"/>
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
                        <circle cx="12" cy="5" r="1" fill="currentColor"/>
                        <circle cx="12" cy="12" r="1" fill="currentColor"/>
                        <circle cx="12" cy="19" r="1" fill="currentColor"/>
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
