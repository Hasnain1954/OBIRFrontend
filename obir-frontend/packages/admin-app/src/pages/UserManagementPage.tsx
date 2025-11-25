/**
 * User Management Page
 * Purpose: Manage users, access tiers, and permissions
 * Design: Based on OBIR Design System - Matches Range and Assessment List Pages
 */
import { useState } from 'react';
import './UserManagementPage.css';

const UserManagementPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('All Tiers');
  const [statusFilter, setStatusFilter] = useState('All Status');

  // Mock user data
  const users = [
    {
      id: 1,
      name: 'John Admin',
      email: 'john.admin@obir.com',
      tier: 'Tier 6',
      status: 'Active',
      organization: 'Head Office',
      joinDate: '2024-01-15',
    },
    {
      id: 2,
      name: 'Jane Manager',
      email: 'jane.manager@obir.com',
      tier: 'Tier 4',
      status: 'Active',
      organization: 'Regional Office',
      joinDate: '2024-02-01',
    },
    {
      id: 3,
      name: 'Mike Specialist',
      email: 'mike.specialist@obir.com',
      tier: 'Tier 2',
      status: 'Active',
      organization: 'Branch Office',
      joinDate: '2024-03-10',
    },
    {
      id: 4,
      name: 'Sarah Analyst',
      email: 'sarah.analyst@obir.com',
      tier: 'Tier 1A',
      status: 'Active',
      organization: 'Head Office',
      joinDate: '2024-01-20',
    },
    {
      id: 5,
      name: 'Robert Former',
      email: 'robert.former@obir.com',
      tier: 'Tier 3',
      status: 'Inactive',
      organization: 'Branch Office',
      joinDate: '2023-06-05',
    },
  ];

  // Filter users based on search and filter criteria
  const filteredUsers = users.filter((user) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      user.name.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower) ||
      user.organization.toLowerCase().includes(searchLower);

    const matchesTier = tierFilter === 'All Tiers' || user.tier === tierFilter;
    const matchesStatus = statusFilter === 'All Status' || user.status === statusFilter;

    return matchesSearch && matchesTier && matchesStatus;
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
    <div className="user-management">
      {/* Page Header */}
      <div className="users-header">
        <div className="header-text">
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Manage users, access tiers, and permissions</p>
        </div>
        <div className="header-actions">
          <button className="btn-submit">Add New User</button>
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
                placeholder="Search by Name, Email, or Organization."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="search-filters">
              <select
                className="filter-select"
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value)}
              >
                <option>All Tiers</option>
                <option>Tier 1A</option>
                <option>Tier 2</option>
                <option>Tier 3</option>
                <option>Tier 4</option>
                <option>Tier 5</option>
                <option>Tier 6</option>
              </select>
              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option>All Status</option>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="users-table-section">
        <h2 className="table-heading">Users ({filteredUsers.length})</h2>
        <div className="table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>User Name</th>
                <th>Email</th>
                <th>Access Tier</th>
                <th>Organization</th>
                <th>Status</th>
                <th>Join Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td className="user-name">{user.name}</td>
                  <td className="user-email">{user.email}</td>
                  <td className="user-tier">{user.tier}</td>
                  <td>{user.organization}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(user.status)}`}>
                      {user.status}
                    </span>
                  </td>
                  <td>{user.joinDate}</td>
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
                    <button className="action-btn" title="Permissions">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M12 15a3 3 0 100-6 3 3 0 000 6z"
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

export default UserManagementPage;
