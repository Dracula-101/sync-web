import axios, { AxiosError } from 'axios';

export interface ErrorDetails {
  message: string;
  code?: string;
  statusCode?: number;
  timestamp: string;
  type: 'network' | 'auth' | 'validation' | 'server' | 'client' | 'unknown';
  retryable: boolean;
}

export function parseError(error: unknown): ErrorDetails {
  const timestamp = new Date().toISOString();

  // Network/Connection errors
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{
      meta?: { success: boolean; status_code: number; timestamp: string };
      message?: string;
      error?: string;
      errors?: Array<{ message: string; detail: string; code: string }>;
    }>;

    // No response - network error
    if (!axiosError.response) {
      return {
        message: axiosError.request
          ? 'Cannot connect to server. Please check your internet connection.'
          : 'Network request failed. Please try again.',
        type: 'network',
        retryable: true,
        timestamp,
      };
    }

    const { status, data } = axiosError.response;
    const statusCode = data?.meta?.status_code || status;

    // Extract error message from backend response
    let message = 'An error occurred';
    let code: string | undefined;

    if (data?.errors?.[0]) {
      const firstError = data.errors[0];
      code = firstError.code;
      message = firstError.message || data.message || message;
      if (firstError.detail && !message.includes(firstError.detail)) {
        const cleanDetail = firstError.detail.split('[')[0].trim();
        if (cleanDetail) {
          message = `${message}: ${cleanDetail}`;
        }
      }
    } else if (data?.message) {
      message = data.message;
    } else if (data?.error) {
      message = data.error;
    }

    // Categorize by status code
    if (status >= 500) {
      return {
        message: message || 'Server error. Please try again later.',
        code,
        statusCode,
        type: 'server',
        retryable: true,
        timestamp,
      };
    }

    if (status === 401) {
      return {
        message: message || 'Authentication required. Please log in.',
        code: code || 'UNAUTHORIZED',
        statusCode,
        type: 'auth',
        retryable: false,
        timestamp,
      };
    }

    if (status === 403) {
      return {
        message: message || 'Access forbidden.',
        code: code || 'FORBIDDEN',
        statusCode,
        type: 'auth',
        retryable: false,
        timestamp,
      };
    }

    if (status === 404) {
      return {
        message: message || 'Resource not found.',
        code: code || 'NOT_FOUND',
        statusCode,
        type: 'client',
        retryable: false,
        timestamp,
      };
    }

    if (status >= 400 && status < 500) {
      return {
        message,
        code,
        statusCode,
        type: 'validation',
        retryable: false,
        timestamp,
      };
    }

    return {
      message,
      code,
      statusCode,
      type: 'unknown',
      retryable: false,
      timestamp,
    };
  }

  // Non-Axios errors
  if (error instanceof Error) {
    return {
      message: error.message,
      type: 'unknown',
      retryable: false,
      timestamp,
    };
  }

  return {
    message: 'An unexpected error occurred',
    type: 'unknown',
    retryable: false,
    timestamp,
  };
}

export function logError(context: string, error: unknown, additionalData?: Record<string, unknown>): void {
  const errorDetails = parseError(error);

  console.error(`[${context}]`, {
    ...errorDetails,
    ...additionalData,
    rawError: error,
  });
}

export function getUserMessage(error: unknown): string {
  const details = parseError(error);
  return details.message;
}

export function shouldRetry(error: unknown): boolean {
  const details = parseError(error);
  return details.retryable;
}
