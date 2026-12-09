import { User, PaginatedResponse } from '@aeip/shared-types';

export async function getUsers(page = 1, perPage = 20): Promise<PaginatedResponse<User>> {
  const res = await fetch(`/api/users?page=${page}&perPage=${perPage}`);
  if (!res.ok) throw new Error(`Failed to fetch users: ${res.status}`);
  return res.json();
}
