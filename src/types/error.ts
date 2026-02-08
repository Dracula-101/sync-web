// Backend Error Response Types
export interface BackendErrorMeta {
  success: boolean;
  status_code: number;
  timestamp: string;
}

export interface BackendErrorDetail {
  timestamp: string;
  code: string;
  message: string;
  detail: string;
  error: string;
  internal_message: string;
  file: string;
  function: string;
  line: number;
}

export interface BackendErrorResponse {
  meta: BackendErrorMeta;
  message: string;
  errors: BackendErrorDetail[];
}

// Generic API Error Response
export interface ApiErrorResponse {
  message?: string;
  error?: string;
  errors?: BackendErrorDetail[] | string[];
  meta?: BackendErrorMeta;
}
