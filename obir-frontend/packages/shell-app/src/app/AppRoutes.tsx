/**
 * App Routes Configuration
 * Purpose: Route orchestration with role-based access control
 * Architecture: Persistent Dashboard Layout with dynamic module content
 * Reuse: ProtectedRoute, RemoteRoutes
 */
import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import LoginPage from '@/pages/LoginPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import VerificationCodePage from '@/pages/VerificationCodePage';
import CreatePasswordPage from '@/pages/CreatePasswordPage';
import DashboardPage from '@/pages/DashboardPage';
import ForbiddenPage from '@/pages/ForbiddenPage';
import NotFoundPage from '@/pages/NotFoundPage';
import RemoteRoutes from '@/routes/remoteRoutes';
import { useAuth } from '@/core/auth/useAuth';

export default function AppRoutes() {
  const { isAuthenticated, isLoading, ensureAuthenticated } = useAuth();

  // Ensure authentication on component mount
  useEffect(() => {
    ensureAuthenticated();
  }, [ensureAuthenticated]);

  // Show loading state while checking authentication
  if (isLoading) {
    return <div aria-busy="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>Loading...</div>;
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-code" element={<VerificationCodePage />} />
      <Route path="/create-password" element={<CreatePasswordPage />} />
      <Route path="/forbidden" element={<ForbiddenPage />} />

      {/* Protected routes - Dashboard and Remote modules */}
      {isAuthenticated ? (
        <>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Dashboard page with persistent layout and dashboard content */}
          <Route path="/dashboard" element={<DashboardPage />} />
          
          {/* Remote modules with persistent DashboardLayout wrapper */}
          <Route path="/*" element={<RemoteRoutes />} />
        </>
      ) : (
        <Route path="*" element={<Navigate to="/login" replace />} />
      )}

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
