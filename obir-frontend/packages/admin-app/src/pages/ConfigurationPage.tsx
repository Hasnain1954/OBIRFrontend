/**
 * System Configuration Page
 * Purpose: Manage system settings and configuration
 * Design: Based on OBIR Design System - Matches Range and Assessment List Pages
 */
import { useState } from 'react';
import './ConfigurationPage.css';

const ConfigurationPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All Types');

  // Configuration sections
  const configSections = [
    {
      id: 1,
      title: 'Weighting Rules',
      description: 'Configure weighting rules for assessment scoring and calculations',
      icon: '⚖️',
      type: 'Rules Engine',
      lastModified: '2025-01-15',
      status: 'Active',
    },
    {
      id: 2,
      title: 'Business Rules',
      description: 'Define business logic and conditional workflows',
      icon: '📋',
      type: 'Rules Engine',
      lastModified: '2025-01-18',
      status: 'Active',
    },
    {
      id: 3,
      title: 'Service Packages',
      description: 'Configure service package definitions and pricing',
      icon: '📦',
      type: 'Settings',
      lastModified: '2025-01-10',
      status: 'Active',
    },
    {
      id: 4,
      title: 'Assessment Templates',
      description: 'Manage assessment question templates and frameworks',
      icon: '📑',
      type: 'Templates',
      lastModified: '2025-01-20',
      status: 'Active',
    },
  ];

  // Current configuration settings
  const configurations = [
    {
      id: 1,
      name: 'Assessment Timeout',
      type: 'Time',
      value: '30 minutes',
      status: 'Active',
    },
    {
      id: 2,
      name: 'Max Upload Size',
      type: 'File',
      value: '50 MB',
      status: 'Active',
    },
    {
      id: 3,
      name: 'Approval SLA',
      type: 'Workflow',
      value: '48 hours',
      status: 'Active',
    },
    {
      id: 4,
      name: 'Minimum Password Length',
      type: 'Security',
      value: '12 characters',
      status: 'Active',
    },
    {
      id: 5,
      name: 'Session Duration',
      type: 'Security',
      value: '8 hours',
      status: 'Active',
    },
  ];

  // Filter configurations
  const filteredConfigs = configurations.filter((config) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      config.name.toLowerCase().includes(searchLower) ||
      config.type.toLowerCase().includes(searchLower) ||
      config.value.toLowerCase().includes(searchLower);

    const matchesType = typeFilter === 'All Types' || config.type === typeFilter;

    return matchesSearch && matchesType;
  });

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Active':
        return 'status-active';
      case 'Inactive':
        return 'status-inactive';
      default:
        return 'status-active';
    }
  };

  return (
    <div className="configuration-management">
      {/* Page Header */}
      <div className="config-header">
        <div className="header-text">
          <h1 className="page-title">System Configuration</h1>
          <p className="page-subtitle">Manage system settings, rules, and configuration</p>
        </div>
      </div>

      {/* Configuration Modules Cards */}
      <div className="config-cards-grid">
        {configSections.map((section) => (
          <div key={section.id} className="config-card">
            <div className="config-card-header">
              <div className="config-card-icon">{section.icon}</div>
              <h3 className="config-card-title">{section.title}</h3>
            </div>
            <p className="config-card-description">{section.description}</p>
            <div className="config-card-meta">
              <div>{section.type}</div>
              <div>Modified: {section.lastModified}</div>
            </div>
            <a href="#" className="config-card-link">
              Configure
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </a>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="search-filters-section">
        <div>
          <h2 className="search-section-title">Configuration Settings</h2>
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
                placeholder="Search by Configuration Name or Value."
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
                <option>Time</option>
                <option>File</option>
                <option>Workflow</option>
                <option>Security</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Configuration Table */}
      <div className="config-table-section">
        <h2 className="table-heading">Active Settings ({filteredConfigs.length})</h2>
        <div className="table-wrapper">
          <table className="config-table">
            <thead>
              <tr>
                <th>Configuration Name</th>
                <th>Type</th>
                <th>Value</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredConfigs.map((config) => (
                <tr key={config.id}>
                  <td className="config-name">{config.name}</td>
                  <td className="config-type">{config.type}</td>
                  <td className="config-value">{config.value}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(config.status)}`}>
                      {config.status}
                    </span>
                  </td>
                  <td className="actions">
                    <button className="action-btn" title="Edit">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <path
                          d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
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

export default ConfigurationPage;
