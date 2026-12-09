export interface ApiError {
  message: string;
  status: number;
  details?: unknown;
}

export async function apiFetch<T>(
  input: RequestInfo,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(input, {
    ...init,
    credentials: 'include',
    headers: {
      ...(init?.headers ?? {}),
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const err: ApiError = {
      message: (errorBody as any).message ?? response.statusText,
      status: response.status,
      details: errorBody,
    };
    throw err;
  }
  return response.json();
}

export async function signIn(data: { email: string; password: string }) {
  return apiFetch<{ token: string }>('/api/auth/signin', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function registerUser(data: { email: string; password: string }) {
  return apiFetch<{ id: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
