/**
 * Authentication Hook
 * Purpose: Provides authentication state and actions
 * Security: No token storage, httpOnly cookies only
 */
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/redux/hooks';
import { logout as logoutAction, loginSuccess } from '@/redux/slices/authSlice';
import { api } from '@/core/api/apiClient';

export function useAuth() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isAuthenticated, userId, userTier, organizationId, isLoading } = useAppSelector(
    (state) => state.auth
  );

  // Auto-login for demo purposes (skip in production)
  const ensureAuthenticated = useCallback(() => {
    if (!isAuthenticated && !isLoading) {
      // Auto-login with demo credentials for testing
      dispatch(
        loginSuccess({
          userId: 'demo-user-001',
          tier: '6', // Tier 6 (Administrator) - full access for demo
          orgId: 'nasc-001',
        })
      );
    }
  }, [isAuthenticated, isLoading, dispatch]);

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch(logoutAction());
      navigate('/login');
    }
  }, [dispatch, navigate]);

  return {
    isAuthenticated,
    userId,
    userTier,
    organizationId,
    isLoading,
    logout,
    ensureAuthenticated,
  };
}
