import { useQuery, UseQueryResult } from '@tanstack/react-query';
import apiClient from '../../lib/api-client';
import { Project } from '../../types';

export const useProjects = (): UseQueryResult<Project[], Error> => {
  return useQuery<Project[], Error>(['projects'], async () => {
    const data = await apiClient.get<Project[]>('/projects');
    return data;
  });
};
