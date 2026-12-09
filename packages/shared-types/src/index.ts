export interface PaginationCursor {
  after?: string;
  before?: string;
  limit?: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  cursor: PaginationCursor;
}

// Example entity types
export interface Tenant {
  id: string;
  name: string;
}

export interface User {
  id: string;
  email: string;
  tenantId: string;
}
