/**
 * UI Slice
 * Purpose: UI state management (notifications, modals, etc.)
 */
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info' | 'workflow';
  message: string;
  data?: unknown;
}

export interface UIState {
  notifications: Notification[];
  isSidebarOpen: boolean;
}

const initialState: UIState = {
  notifications: [],
  isSidebarOpen: true,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id'>>) => {
      state.notifications.push({
        ...action.payload,
        id: crypto.randomUUID(),
      });
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter((n) => n.id !== action.payload);
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
  },
});

export const { addNotification, removeNotification, clearNotifications, toggleSidebar } =
  uiSlice.actions;
export default uiSlice.reducer;
