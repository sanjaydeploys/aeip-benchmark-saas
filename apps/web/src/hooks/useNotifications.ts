import { useQuery, UseQueryResult } from '@tanstack/react-query';
import apiClient from '../../lib/api-client';
import { Notification } from '../../types';

export const useNotifications = (): UseQueryResult<Notification[], Error> => {
  return useQuery<Notification[], Error>(['notifications'], async () => {
    const data = await apiClient.get<Notification[]>('/notifications');
    return data;
  }, {
    refetchInterval: 30000,
  });
};
