/**
 * DashboardLayout Component
 * Purpose: Unified layout wrapper for all dashboard modules
 * Architecture: Single point of maintenance for header, sidebar, footer
 * Integration: Works with Redux navigation state and Module Federation
 * Optimization: Memoized to prevent re-renders when remote modules load/unload
 */
import { ReactNode, memo } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import MainContent from './MainContent';
import Footer from './Footer';
import './styles.css';

export interface DashboardLayoutProps {
  children: ReactNode;
  /** Optional custom header content */
  headerActions?: ReactNode;
  /** Hide sidebar for specific views */
  hideSidebar?: boolean;
  /** Hide footer for specific views */
  hideFooter?: boolean;
  /** Navigation callback for sidebar items */
  onSidebarNavigate?: (path: string) => void;
  /** Current route path for sidebar active state */
  currentPath?: string;
}

const DashboardLayout = memo(function DashboardLayout({
  children,
  headerActions,
  hideSidebar = false,
  hideFooter = false,
  onSidebarNavigate,
  currentPath = '/dashboard',
}: DashboardLayoutProps) {
  return (
    <div className="obir-dashboard-layout">
      <Header actions={headerActions} />
      
      <div className="obir-dashboard-layout__body">
        {!hideSidebar && <Sidebar onNavigate={onSidebarNavigate} currentPath={currentPath} />}
        
        <MainContent>
          {children}
        </MainContent>
      </div>

      {!hideFooter && <Footer />}
    </div>
  );
}, (prevProps, nextProps) => {
  // Return true if props are equal (don't re-render), false otherwise
  return (
    prevProps.children === nextProps.children &&
    prevProps.currentPath === nextProps.currentPath &&
    prevProps.hideSidebar === nextProps.hideSidebar &&
    prevProps.hideFooter === nextProps.hideFooter &&
    prevProps.onSidebarNavigate === nextProps.onSidebarNavigate
  );
});

export default DashboardLayout;
