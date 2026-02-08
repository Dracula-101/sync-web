// Common API Response Types
export interface ApiResponse<T = unknown> {
  message?: string;
  data?: T;
  error?: string;
  code?: string;
  details?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Media Types
export interface MediaAsset {
  id: string;
  url: string;
  width: number;
  height: number;
}
