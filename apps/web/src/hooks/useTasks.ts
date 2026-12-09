import { useQuery, UseQueryResult } from '@tanstack/react-query';
import apiClient from '../../lib/api-client';
import { Task } from '../../types';

export const useTasks = (): UseQueryResult<Task[], Error> => {
  return useQuery<Task[], Error>(['tasks'], async () => {
    const data = await apiClient.get<Task[]>('/tasks');
    return data;
  });
};
