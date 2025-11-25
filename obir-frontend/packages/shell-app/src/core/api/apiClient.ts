/**
 * Centralized API Client
 * Purpose: Axios instance with interceptors for authentication and error handling
 * Security: httpOnly cookies, no token storage, correlation IDs, W3C trace context
 */
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ENV } from '@/core/config/env';

export const api = axios.create({
  baseURL: ENV.REACT_APP_API_BASE_URL,
  withCredentials: true, // Important: enables httpOnly cookies
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Add correlation ID and trace context
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const correlationId = crypto.randomUUID();
    const traceId = correlationId.replace(/-/g, '');
    const spanId = crypto.randomUUID().substring(0, 16).replace(/-/g, '');

    config.headers = config.headers || {};
    config.headers['X-Correlation-ID'] = correlationId;
    config.headers['traceparent'] = `00-${traceId}-${spanId}-01`;

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor: Handle 401 and retry with token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Attempt to refresh token
        await api.post('/api/auth/refresh-token');
        // Retry original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
