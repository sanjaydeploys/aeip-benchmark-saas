import { Task, PaginatedResponse } from '@aeip/shared-types';

export async function getTasks(params: {
  projectId?: string;
  status?: string;
  assigneeId?: string;
  page?: number;
  perPage?: number;
} = {}): Promise<PaginatedResponse<Task>> {
  const query = new URLSearchParams();
  if (params.projectId) query.append('projectId', params.projectId);
  if (params.status) query.append('status', params.status);
  if (params.assigneeId) query.append('assigneeId', params.assigneeId);
  query.append('page', String(params.page ?? 1));
  query.append('perPage', String(params.perPage ?? 20));
  const res = await fetch(`/api/tasks?${query.toString()}`);
  if (!res.ok) throw new Error(`Failed to fetch tasks: ${res.status}`);
  return res.json();
}

export async function createTask(data: {
  projectId: string;
  title: string;
  description?: string;
  assigneeId?: string;
  dueDate?: string;
}): Promise<Task> {
  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Failed to create task: ${res.status}`);
  return res.json();
}

export async function updateTask(id: string, updates: Partial<Omit<Task, 'id'>>): Promise<Task> {
  const res = await fetch(`/api/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error(`Failed to update task: ${res.status}`);
  return res.json();
}

export async function bulkUpdateTasks(ids: string[], updates: Partial<Omit<Task, 'id'>>): Promise<Task[]> {
  const res = await fetch('/api/tasks/bulk', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids, updates }),
  });
  if (!res.ok) throw new Error(`Bulk update failed: ${res.status}`);
  return res.json();
}
