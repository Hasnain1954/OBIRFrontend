/**
 * Auth Slice
 * Purpose: Authentication state management
 * Security: No tokens stored in Redux (httpOnly cookies only)
 */
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AuthState {
  isAuthenticated: boolean;
  userId: string | null;
  userTier: string | null;
  organizationId: string | null;
  isLoading: boolean;
}

const initialState: AuthState = {
  isAuthenticated: false,
  userId: null,
  userTier: null,
  organizationId: null,
  isLoading: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (
      state,
      action: PayloadAction<{
        userId: string;
        tier: string;
        orgId: string;
      }>
    ) => {
      state.isAuthenticated = true;
      state.userId = action.payload.userId;
      state.userTier = action.payload.tier;
      state.organizationId = action.payload.orgId;
      state.isLoading = false;
    },
    logout: () => initialState,
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const { loginSuccess, logout, setLoading } = authSlice.actions;
export default authSlice.reducer;
