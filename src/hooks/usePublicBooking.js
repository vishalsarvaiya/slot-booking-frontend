import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/api/client.js';
import { getPublicBookingLink } from '@/api/publicBooking.js';

function isNotFoundError(error) {
  return error instanceof ApiError && error.status === 404;
}

export function usePublicBooking(token) {
  const query = useQuery({
    queryKey: ['publicBooking', token],
    queryFn: ({ signal }) => getPublicBookingLink(token, signal),
    retry: false,
    gcTime: 0,
  });

  const { data, error, isError, refetch } = query;

  const refresh = useCallback(async () => {
    const result = await refetch({ throwOnError: false });
    return result.isError ? null : (result.data ?? null);
  }, [refetch]);

  const refreshError =
    isError && data && !isNotFoundError(error)
      ? error?.message || 'We could not refresh the open times. Please try again.'
      : '';

  return {
    data: data ?? null,
    error,
    isPending: query.isPending,
    isError,
    notFound: isNotFoundError(error),
    refreshing: query.isFetching && !query.isPending,
    refreshError,
    reload: refresh,
    refresh,
  };
}
