import { Project, PaginatedResponse } from '@aeip/shared-types';

export async function getProjects(page = 1, perPage = 20): Promise<PaginatedResponse<Project>> {
  const res = await fetch(`/api/projects?page=${page}&perPage=${perPage}`);
  if (!res.ok) throw new Error(`Failed to fetch projects: ${res.status}`);
  return res.json();
}

export async function createProject(data: { name: string; description?: string }): Promise<Project> {
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Failed to create project: ${res.status}`);
  return res.json();
}
