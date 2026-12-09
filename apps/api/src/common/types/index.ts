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

export interface JwtPayload {
  sub: string;
  email: string;
  tenantId: string;
  iat?: number;
  exp?: number;
}
