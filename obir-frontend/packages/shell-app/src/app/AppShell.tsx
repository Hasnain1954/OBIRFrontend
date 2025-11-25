/**
 * App Shell Component
 * Purpose: Main layout routing - distinguishes between auth pages and dashboard pages
 * Architecture: Auth pages and dashboard pages use DashboardLayout (from AppRoutes)
 *              Other pages use shell layout
 * Reuse: AppRoutes
 */
import { Suspense, memo } from 'react';
import { useLocation } from 'react-router-dom';
import AppRoutes from './AppRoutes';

const AppShell = memo(function AppShell() {
  const location = useLocation();

  // Don't show header/footer on auth pages
  const isAuthPage = ['/login', '/reset-password', '/verify-code', '/create-password'].some(path => 
    location.pathname.startsWith(path)
  );

  // Dashboard routes that use the persistent DashboardLayout
  const dashboardRoutes = [
    '/dashboard',
    '/assessments',
    '/indicative-ranges',
    '/range',
    '/funding-plans',
    '/workflow',
    '/reports',
    '/admin',
    '/forbidden',
  ];

  // Check if current path is a dashboard route
  const isDashboardRoute = dashboardRoutes.some(route => 
    location.pathname.startsWith(route)
  );

  // Show AppRoutes only (which contains DashboardLayout) for auth and dashboard routes
  if (isAuthPage || isDashboardRoute) {
    return (
      <Suspense fallback={<div aria-busy="true">Loading...</div>}>
        <AppRoutes />
      </Suspense>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Skip to main content link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Main Content */}
      <main
        id="main-content"
        role="main"
        style={{
          flex: 1,
          width: '100%',
          padding: 0,
        }}
      >
        <Suspense fallback={<div aria-busy="true">Loading...</div>}>
          <AppRoutes />
        </Suspense>
      </main>

      {/* Footer */}
      <footer
        role="contentinfo"
        style={{
          background: 'var(--color-bg-secondary)',
          padding: 'var(--spacing-md)',
          textAlign: 'center',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <p style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
          © 2025 OBIR - Outcomes Based Indicative Range System
        </p>
      </footer>
    </div>
  );
});

export default AppShell;
