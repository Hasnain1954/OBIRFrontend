/**
 * Header Component
 * Purpose: Top navigation bar with logo, search, notifications, and user menu
 * Features: Consistent across all modules
 * Architecture: Memoized to prevent re-renders when modules change
 */
import { ReactNode, useState, memo } from 'react';

export interface HeaderProps {
  actions?: ReactNode;
}

const Header = memo(function Header({ actions }: HeaderProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const handleLogout = () => {
    // Add logout logic here
    setIsDropdownOpen(false);
  };

  return (
    <header className="obir-dashboard-header">
      <div className="obir-dashboard-header__left">
        <div className="obir-dashboard-header__logo">
          <div className="obir-logo">
            <svg width="40" height="40" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Outer Circle */}
              <circle cx="100" cy="100" r="95" fill="#16A249" />
              
              {/* Top Leaf */}
              <ellipse cx="100" cy="40" rx="18" ry="35" fill="#E8F5E9" opacity="0.9" />
              
              {/* Right Leaf */}
              <ellipse cx="160" cy="100" rx="18" ry="35" fill="#E8F5E9" opacity="0.9" transform="rotate(90 160 100)" />
              
              {/* Bottom Leaf */}
              <ellipse cx="100" cy="160" rx="18" ry="35" fill="#E8F5E9" opacity="0.9" />
              
              {/* Left Leaf */}
              <ellipse cx="40" cy="100" rx="18" ry="35" fill="#E8F5E9" opacity="0.9" transform="rotate(90 40 100)" />
            </svg>
          </div>
          <div className="obir-dashboard-header__title">
            <h1>OBIR Management System</h1>
            <p>Secure access to quality assurance systems</p>
          </div>
        </div>
      </div>

      <div className="obir-dashboard-header__right">
        <div className="obir-dashboard-header__search">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16zM19 19l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <input 
            type="search" 
            placeholder="Search cases, reports..." 
            className="obir-dashboard-header__search-input"
          />
        </div>

        {actions}
        
        <div className="obir-dashboard-header__notification-wrapper">
          <button 
            className="obir-dashboard-header__notifications"
            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
            title="Notifications"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <span className="obir-dashboard-header__badge">3</span>
          </button>

          {isNotificationOpen && (
            <div className="obir-dashboard-header__notification-panel">
              <div className="obir-dashboard-header__notification-header">
                Notifications
              </div>
              <div className="obir-dashboard-header__notification-item">
                <div className="obir-dashboard-header__notification-title">Urgent: Death notification overdue</div>
                <div className="obir-dashboard-header__notification-meta">DTH-345678 • 2 hours ago</div>
              </div>
              <div className="obir-dashboard-header__notification-item">
                <div className="obir-dashboard-header__notification-title">Critical incident reported</div>
                <div className="obir-dashboard-header__notification-meta">INC-345678 • 4 hours ago</div>
              </div>
              <div className="obir-dashboard-header__notification-item">
                <div className="obir-dashboard-header__notification-title">Complaint deadline approaching</div>
                <div className="obir-dashboard-header__notification-meta">DTH-345678 • 2 hours ago</div>
              </div>
            </div>
          )}
        </div>

        <div 
          className="obir-dashboard-header__user"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        >
          <img 
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23E8F5E9'/%3E%3Ccircle cx='20' cy='15' r='6' fill='%2316A249'/%3E%3Cpath d='M10 25c0-5.523 4.477-10 10-10s10 4.477 10 10v5H10v-5z' fill='%2316A249'/%3E%3C/svg%3E" 
            alt="User avatar" 
            className="obir-dashboard-header__avatar"
          />
          <div className="obir-dashboard-header__user-info">
            <span className="obir-dashboard-header__user-name">Quality Manager</span>
            <span className="obir-dashboard-header__user-email">admin@healthcare-qa.com</span>
          </div>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="obir-dashboard-header__dropdown">
            <path d="M12 6l-4 4-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          
          {isDropdownOpen && (
            <div className="obir-dashboard-header__dropdown-menu">
              <div className="obir-dashboard-header__dropdown-header">
                My Account
              </div>
              <a href="#profile" className="obir-dashboard-header__dropdown-item">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Profile</span>
              </a>
              <a href="#settings" className="obir-dashboard-header__dropdown-item">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33 8 8 0 0 0-9.53-9.53 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0 .33 1.82 8 8 0 0 0 9.53 9.53z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Settings</span>
              </a>
              <button onClick={handleLogout} className="obir-dashboard-header__dropdown-item obir-dashboard-header__dropdown-logout">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
});

export default Header;
