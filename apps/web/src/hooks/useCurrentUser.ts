import { useQuery, UseQueryResult } from '@tanstack/react-query';
import apiClient from '../../lib/api-client';
import { User } from '../../types';

export const useCurrentUser = (): UseQueryResult<User, Error> => {
  return useQuery<User, Error>(['currentUser'], async () => {
    const data = await apiClient.get<User>('/me');
    return data;
  }, {
    staleTime: Infinity,
  });
};
