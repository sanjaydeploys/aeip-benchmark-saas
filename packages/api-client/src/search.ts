import { Project, Task, User, PaginatedResponse } from '@aeip/shared-types';

type SearchResult = Project | Task | User;

export async function search(query: string, page = 1, perPage = 20): Promise<PaginatedResponse<SearchResult>> {
  const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&page=${page}&perPage=${perPage}`);
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  return res.json();
}
