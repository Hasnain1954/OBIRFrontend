/**
 * Admin Dashboard Page
 * Purpose: System administration dashboard and quick access to admin functions
 * Design: Based on OBIR Design System - Matches Range and Assessment List Pages
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Modules');

  // Admin modules/sections
  const adminModules = [
    {
      id: 1,
      title: 'User Management',
      description: 'Manage users, access tiers, and permissions across the system',
      icon: '👥',
      category: 'Access Control',
      users: 150,
      link: '/admin/users',
    },
    {
      id: 2,
      title: 'Audit Logs',
      description: 'View immutable system audit trail with comprehensive activity tracking',
      icon: '📋',
      category: 'Compliance',
      records: '15.2K',
      link: '/admin/audit-logs',
    },
    {
      id: 3,
      title: 'System Configuration',
      description: 'Configure weighting rules, business rules, and system settings',
      icon: '⚙️',
      category: 'Settings',
      updated: 'Today',
      link: '/admin/config',
    },
  ];

  // System statistics
  const statistics = [
    { label: 'Active Users', value: 150, change: '+12 this month' },
    { label: 'System Health', value: '99.8%', change: 'Excellent' },
    { label: 'Audit Records', value: '15.2K', change: 'Last 90 days' },
  ];

  return (
    <div className="admin-dashboard">
      {/* Page Header */}
      <div className="admin-header">
        <div className="header-text">
          <h1 className="page-title">System Administration</h1>
          <p className="page-subtitle">Manage system settings, users, and access controls</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="metrics-grid">
        {statistics.map((stat, index) => (
          <div key={index} className="metric-card">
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
              <p className="metric-label">{stat.label}</p>
              <h3 className="metric-value">{stat.value}</h3>
              <p className="metric-change">{stat.change}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Admin Modules Cards */}
      <div className="admin-cards-grid">
        {adminModules.map((module) => (
          <div key={module.id} className="admin-card">
            <div className="admin-card-header">
              <div className="admin-card-icon">{module.icon}</div>
              <h3 className="admin-card-title">{module.title}</h3>
            </div>
            <p className="admin-card-description">{module.description}</p>
            <div className="admin-card-meta">
              <div>{module.category}</div>
            </div>
            <Link to={module.link} className="admin-card-link">
              Manage
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
