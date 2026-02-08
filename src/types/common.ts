// Backend response envelope
export interface ApiMeta {
  success: boolean;
  status_code: number;
  timestamp: string;
}

// Common API Response Types
export interface ApiResponse<T = unknown> {
  meta: ApiMeta;
  message: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  meta: ApiMeta;
  message: string;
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
