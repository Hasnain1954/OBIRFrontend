/**
 * Protected Route Component
 * Purpose: Role-based access control for routes
 * Security: Enforces tier-based permissions
 */
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/core/auth/useAuth';

interface ProtectedRouteProps {
  allowedTiers: string[];
}

export default function ProtectedRoute({ allowedTiers }: ProtectedRouteProps) {
  const { isAuthenticated, userTier, isLoading } = useAuth();

  if (isLoading) {
    return <div aria-busy="true">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (userTier && !allowedTiers.includes(userTier)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}
