import { Notification, PaginatedResponse } from '@aeip/shared-types';

export async function getNotifications(userId: string, page = 1, perPage = 20): Promise<PaginatedResponse<Notification>> {
  const res = await fetch(`/api/users/${userId}/notifications?page=${page}&perPage=${perPage}`);
  if (!res.ok) throw new Error(`Failed to fetch notifications: ${res.status}`);
  return res.json();
}
