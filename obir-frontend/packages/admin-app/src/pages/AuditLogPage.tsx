/**
 * Audit Logs Page
 * Purpose: Display immutable system audit trail
 * Design: Based on OBIR Design System - Matches Range and Assessment List Pages
 */
import { useState } from 'react';
import './AuditLogPage.css';

const AuditLogPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('All Actions');
  const [dateFilter, setDateFilter] = useState('All Dates');

  // Mock audit log data
  const auditLogs = [
    {
      id: 1,
      user: 'John Admin',
      action: 'Create',
      entity: 'Assessment',
      entityId: 'ASS-001',
      details: 'Created new assessment for Client A',
      timestamp: '2025-01-20 14:30:00',
    },
    {
      id: 2,
      user: 'Jane Manager',
      action: 'Update',
      entity: 'Range',
      entityId: 'RNG-005',
      details: 'Updated indicative range values',
      timestamp: '2025-01-20 13:15:00',
    },
    {
      id: 3,
      user: 'Sarah Analyst',
      action: 'View',
      entity: 'Plan',
      entityId: 'PLN-003',
      details: 'Viewed funding plan details',
      timestamp: '2025-01-20 12:45:00',
    },
    {
      id: 4,
      user: 'Mike Specialist',
      action: 'Delete',
      entity: 'Draft Assessment',
      entityId: 'ASS-002',
      details: 'Deleted draft assessment',
      timestamp: '2025-01-20 11:20:00',
    },
    {
      id: 5,
      user: 'John Admin',
      action: 'Update',
      entity: 'User',
      entityId: 'USR-045',
      details: 'Changed user access tier from Tier 2 to Tier 3',
      timestamp: '2025-01-20 10:05:00',
    },
    {
      id: 6,
      user: 'Robert Former',
      action: 'View',
      entity: 'Report',
      entityId: 'REP-012',
      details: 'Accessed quarterly compliance report',
      timestamp: '2025-01-19 16:30:00',
    },
  ];

  // Filter audit logs based on search and filter criteria
  const filteredLogs = auditLogs.filter((log) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      log.user.toLowerCase().includes(searchLower) ||
      log.entity.toLowerCase().includes(searchLower) ||
      log.entityId.toLowerCase().includes(searchLower) ||
      log.details.toLowerCase().includes(searchLower);

    const matchesAction = actionFilter === 'All Actions' || log.action === actionFilter;

    return matchesSearch && matchesAction;
  });

  const getActionClass = (action: string) => {
    switch (action) {
      case 'Create':
        return 'action-create';
      case 'Update':
        return 'action-update';
      case 'Delete':
        return 'action-delete';
      case 'View':
        return 'action-view';
      default:
        return 'action-view';
    }
  };

  return (
    <div className="audit-logs-management">
      {/* Page Header */}
      <div className="audit-header">
        <div className="header-text">
          <h1 className="page-title">Audit Logs</h1>
          <p className="page-subtitle">Immutable system activity and compliance trail</p>
        </div>
        <div className="header-actions">
          <button className="btn-export">Export Logs</button>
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
                placeholder="Search by User, Entity, or Details."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="search-filters">
              <select
                className="filter-select"
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
              >
                <option>All Actions</option>
                <option>Create</option>
                <option>Update</option>
                <option>Delete</option>
                <option>View</option>
              </select>
              <select
                className="filter-select"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              >
                <option>All Dates</option>
                <option>Today</option>
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
                <option>Last 90 Days</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="audit-table-section">
        <h2 className="table-heading">Activity Log ({filteredLogs.length})</h2>
        <div className="table-wrapper">
          <table className="audit-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Action</th>
                <th>Entity Type</th>
                <th>Entity ID</th>
                <th>Details</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id}>
                  <td className="audit-user">{log.user}</td>
                  <td>
                    <span className={`status-badge ${getActionClass(log.action)}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="audit-action">{log.entity}</td>
                  <td className="audit-details">{log.entityId}</td>
                  <td className="audit-details">{log.details}</td>
                  <td className="audit-timestamp">{log.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AuditLogPage;
