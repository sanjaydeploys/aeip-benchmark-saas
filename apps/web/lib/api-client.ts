/**
 * AEIP Benchmark SaaS — Typed API Client
 *
 * Wraps fetch with:
 * - Automatic JSON serialisation / deserialisation
 * - Bearer token injection from NextAuth session
 * - Exponential-backoff retry (idempotent requests only)
 * - Structured error normalisation
 * - Request cancellation via AbortController
 */

import { getSession } from 'next-auth/react';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
  timestamp: string;
  path: string;
}

export class ApiRequestError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly body: ApiError,
    public readonly path: string,
  ) {
    super(body.message ?? `API error ${statusCode}`);
    this.name = 'ApiRequestError';
  }
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  /** Parsed JSON body — will be serialised automatically. */
  json?: unknown;
  /** Query-string params appended to the URL. */
  params?: Record<string, string | number | boolean | null | undefined>;
  /** Override retry count (default: 3 for GET/HEAD). */
  retries?: number;
  /** Timeout in milliseconds (default: 30 000). */
  timeout?: number;
  /** Skip auth-token injection (e.g. public endpoints). */
  skipAuth?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const BASE_URL =
  typeof window === 'undefined'
    ? process.env.API_INTERNAL_URL ?? 'http://api:3001/api/v1'
    : process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

const DEFAULT_TIMEOUT_MS = 30_000;
const RETRYABLE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const RETRYABLE_STATUS_CODES = new Set([429, 502, 503, 504]);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | null | undefined>,
): string {
  const url = new URL(path.startsWith('http') ? path : `${BASE_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v != null) url.searchParams.set(k, String(v));
    });
  }
  return url.toString();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function jitter(base: number): number {
  return base * (1 + Math.random() * 0.3);
}

async function getAuthHeader(
  skip: boolean,
): Promise<Record<string, string>> {
  if (skip) return {};
  if (typeof window === 'undefined') {
    // SSR: rely on cookie forwarding; no Bearer injection.
    return {};
  }
  const session = await getSession();
  const token = (session as { accessToken?: string } | null)?.accessToken;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────

async function request<T>(
  method: string,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    json,
    params,
    retries = RETRYABLE_METHODS.has(method) ? 3 : 0,
    timeout = DEFAULT_TIMEOUT_MS,
    skipAuth = false,
    headers: extraHeaders = {},
    ...rest
  } = options;

  const authHeader = await getAuthHeader(skipAuth);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...authHeader,
    ...(extraHeaders as Record<string, string>),
  };

  const body = json !== undefined ? JSON.stringify(json) : undefined;
  const url = buildUrl(path, params);

  let attempt = 0;
  while (true) {
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        method,
        headers,
        body,
        signal: controller.signal,
        ...rest,
      });

      clearTimeout(timerId);

      if (!response.ok) {
        let errorBody: ApiError;
        try {
          errorBody = (await response.json()) as ApiError;
        } catch {
          errorBody = {
            statusCode: response.status,
            message: response.statusText,
            timestamp: new Date().toISOString(),
            path,
          };
        }

        // Retry on transient server errors for idempotent methods
        if (
          RETRYABLE_STATUS_CODES.has(response.status) &&
          RETRYABLE_METHODS.has(method) &&
          attempt < retries
        ) {
          const delay = jitter(Math.pow(2, attempt) * 500);
          attempt++;
          await sleep(delay);
          continue;
        }

        throw new ApiRequestError(response.status, errorBody, path);
      }

      // 204 No Content
      if (response.status === 204) {
        return undefined as T;
      }

      return response.json() as Promise<T>;
    } catch (err) {
      clearTimeout(timerId);

      if (err instanceof ApiRequestError) throw err;

      if ((err as Error).name === 'AbortError') {
        throw new ApiRequestError(
          408,
          {
            statusCode: 408,
            message: `Request timed out after ${timeout}ms`,
            timestamp: new Date().toISOString(),
            path,
          },
          path,
        );
      }

      if (attempt < retries && RETRYABLE_METHODS.has(method)) {
        const delay = jitter(Math.pow(2, attempt) * 500);
        attempt++;
        await sleep(delay);
        continue;
      }

      throw err;
    }
  }
}

// ─── Public API surface ───────────────────────────────────────────────────────

export const apiClient = {
  get<T>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>('GET', path, options);
  },

  post<T>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>('POST', path, options);
  },

  put<T>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>('PUT', path, options);
  },

  patch<T>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>('PATCH', path, options);
  },

  delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return request<T>('DELETE', path, options);
  },
} as const;

// ─── Resource helpers ─────────────────────────────────────────────────────────

export const projectsApi = {
  list: (params?: { page?: number; pageSize?: number; tenantId?: string }) =>
    apiClient.get<PaginatedResponse<unknown>>('/projects', { params }),
  get: (id: string) => apiClient.get<unknown>(`/projects/${id}`),
  create: (body: unknown) => apiClient.post<unknown>('/projects', { json: body }),
  update: (id: string, body: unknown) =>
    apiClient.patch<unknown>(`/projects/${id}`, { json: body }),
  delete: (id: string) => apiClient.delete<void>(`/projects/${id}`),
};

export const tasksApi = {
  list: (projectId: string, params?: { page?: number; pageSize?: number }) =>
    apiClient.get<PaginatedResponse<unknown>>(`/projects/${projectId}/tasks`, {
      params,
    }),
  get: (projectId: string, taskId: string) =>
    apiClient.get<unknown>(`/projects/${projectId}/tasks/${taskId}`),
  create: (projectId: string, body: unknown) =>
    apiClient.post<unknown>(`/projects/${projectId}/tasks`, { json: body }),
  update: (projectId: string, taskId: string, body: unknown) =>
    apiClient.patch<unknown>(`/projects/${projectId}/tasks/${taskId}`, {
      json: body,
    }),
  delete: (projectId: string, taskId: string) =>
    apiClient.delete<void>(`/projects/${projectId}/tasks/${taskId}`),
};

export const usersApi = {
  me: () => apiClient.get<unknown>('/users/me'),
  update: (body: unknown) => apiClient.patch<unknown>('/users/me', { json: body }),
};

export const tenantsApi = {
  get: (id: string) => apiClient.get<unknown>(`/tenants/${id}`),
  update: (id: string, body: unknown) =>
    apiClient.patch<unknown>(`/tenants/${id}`, { json: body }),
};
