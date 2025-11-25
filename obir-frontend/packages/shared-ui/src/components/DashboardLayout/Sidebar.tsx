/**
 * Sidebar Component
 * Purpose: Left navigation menu with module links
 * Integration: Uses Redux for sidebar state (collapse/expand)
 * Architecture: Memoized to prevent re-renders when modules change
 */
import { useEffect, useState, memo } from 'react';

export interface SidebarProps {
  className?: string;
  onNavigate?: (path: string) => void;
  currentPath?: string;
}

interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: number;
}

const navigationItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', path: '/dashboard' },
  { id: 'assessment', label: 'Assessments', icon: 'assessment', path: '/assessments' },
  { id: 'range', label: 'Indicative Ranges', icon: 'range', path: '/indicative-ranges' },
  { id: 'plan', label: 'Plans', icon: 'plan', path: '/funding-plans' },
  { id: 'workflow', label: 'Workflows', icon: 'workflow', path: '/workflow' },
  { id: 'reporting', label: 'Reporting', icon: 'reporting', path: '/reports' },
  { id: 'admin', label: 'Administration', icon: 'admin', path: '/admin' },
];

const Sidebar = memo(function Sidebar({ className = '', onNavigate, currentPath = '/dashboard' }: SidebarProps) {
  const [activeItem, setActiveItem] = useState('dashboard');

  // Sync active item with current path
  useEffect(() => {
    const currentItem = navigationItems.find(item => currentPath.startsWith(item.path));
    if (currentItem) {
      setActiveItem(currentItem.id);
    }
  }, [currentPath]);

  const handleNavigation = (item: NavItem) => {
    setActiveItem(item.id);
    if (onNavigate) {
      onNavigate(item.path);
    }
  };

  const getIcon = (iconName: string) => {
    const icons: Record<string, JSX.Element> = {
      dashboard: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" fill="currentColor"/>
        </svg>
      ),
      assessment: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
        </svg>
      ),
      range: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
          <path d="M13 2v7h7" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
        </svg>
      ),
      plan: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
          <path d="M9 12h6M9 16h6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
        </svg>
      ),
      workflow: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
        </svg>
      ),
      reporting: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M3 3v18a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V3m0 0H3" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
          <path d="M7 11h10M7 17h10" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
        </svg>
      ),
      admin: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="2" stroke="currentColor" strokeWidth="2"/>
          <path d="M12 1v4m0 8v4M4.22 4.22l2.83 2.83m4.24 4.24l2.83 2.83M1 12h4m8 0h4M4.22 19.78l2.83-2.83m4.24-4.24l2.83-2.83" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
        </svg>
      ),
    };
    return icons[iconName] || icons.dashboard;
  };

  return (
    <aside className={`obir-dashboard-sidebar ${className}`}>
      <nav className="obir-dashboard-sidebar__nav">
        {navigationItems.map((item) => (
          <button
            key={item.id}
            className={`obir-dashboard-sidebar__item ${activeItem === item.id ? 'obir-dashboard-sidebar__item--active' : ''}`}
            onClick={() => handleNavigation(item)}
          >
            <span className="obir-dashboard-sidebar__icon">
              {getIcon(item.icon)}
            </span>
            <span className="obir-dashboard-sidebar__label">{item.label}</span>
            {item.badge && (
              <span className="obir-dashboard-sidebar__badge">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>
    </aside>
  );
}, (prevProps, nextProps) => {
  // Return true if props are equal (don't re-render), false otherwise
  return (
    prevProps.currentPath === nextProps.currentPath &&
    prevProps.onNavigate === nextProps.onNavigate &&
    prevProps.className === nextProps.className
  );
});

export default Sidebar;
