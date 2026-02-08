import axios from 'axios';
import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Request interceptor
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Get token from localStorage
    const token = localStorage.getItem('accessToken');

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to refresh the token
        const refreshToken = localStorage.getItem('refreshToken');

        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
            refresh_token: refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data;

          // Save new tokens
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          // Retry original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }

          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// Helper function to handle API errors
export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{
      meta?: { success: boolean; status_code: number; timestamp: string };
      message?: string;
      error?: string;
      errors?: Array<{ message: string; detail: string; code: string }>;
    }>;

    if (axiosError.response?.data) {
      const data = axiosError.response.data;

      // Handle backend error format with meta, message, and errors array
      if (data.message) {
        if (data.errors && data.errors.length > 0) {
          const firstError = data.errors[0];
          return `${data.message}${firstError.detail ? `: ${firstError.detail.split('[')[0].trim()}` : ''}`;
        }
        return data.message;
      }

      // Fallback to error field
      if (data.error) {
        return data.error;
      }

      // If errors array exists but no message, use first error's message
      if (data.errors && data.errors.length > 0) {
        return data.errors[0].message || 'An error occurred';
      }

      // Fallback based on status code
      if (axiosError.response.status === 404) {
        return 'Resource not found';
      }
      if (axiosError.response.status === 401) {
        return 'Authentication failed. Please check your credentials.';
      }
      if (axiosError.response.status === 403) {
        return 'Access forbidden. You do not have permission.';
      }
      if (axiosError.response.status === 500) {
        return 'Server error. Please try again later.';
      }
    }

    // No response from server
    if (axiosError.request) {
      return 'No response from server. Please check your connection and ensure the backend is running.';
    }

    // Request setup error
    if (axiosError.message) {
      return axiosError.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred';
};

// Helper to extract detailed error information for logging
export const getDetailedErrorInfo = (error: unknown): {
  message: string;
  statusCode?: number;
  errorCode?: string;
  details?: string;
  timestamp?: string;
} => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{
      meta?: { success: boolean; status_code: number; timestamp: string };
      message?: string;
      errors?: Array<{ message: string; detail: string; code: string; timestamp: string }>;
    }>;

    if (axiosError.response?.data) {
      const data = axiosError.response.data;
      const firstError = data.errors?.[0];

      return {
        message: data.message || 'An error occurred',
        statusCode: data.meta?.status_code || axiosError.response.status,
        errorCode: firstError?.code,
        details: firstError?.detail,
        timestamp: data.meta?.timestamp || firstError?.timestamp,
      };
    }

    return {
      message: axiosError.message || 'Network error',
      statusCode: axiosError.response?.status,
    };
  }

  return {
    message: error instanceof Error ? error.message : 'Unknown error',
  };
};
