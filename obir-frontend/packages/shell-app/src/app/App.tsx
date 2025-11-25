/**
 * Root Application Component
 * Purpose: Main app shell with error boundary and routing
 * Reuse: AppShell, AppRoutes, ErrorBoundary
 */
import { useEffect } from 'react';
import ErrorBoundary from './ErrorBoundary';
import AppShell from './AppShell';
import { useAppDispatch } from '@/redux/hooks';
import { useAuth } from '@/core/auth/useAuth';
import { initializeTelemetry } from '@/core/telemetry/telemetry';

export default function App() {
  const dispatch = useAppDispatch();
  const { ensureAuthenticated } = useAuth();

  useEffect(() => {
    // Initialize telemetry
    initializeTelemetry();

    // Auto-login for demo
    ensureAuthenticated();
  }, [dispatch, ensureAuthenticated]);

  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
