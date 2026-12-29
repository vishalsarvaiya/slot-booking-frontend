import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentUser, loginAccount, logoutAccount, registerAccount } from '@/api/auth.js';
import { ApiError, SESSION_EXPIRED_EVENT } from '@/api/client.js';

export const sessionQueryKey = ['auth', 'session'];

async function fetchSession({ signal }) {
  try {
    return await getCurrentUser(signal);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export function useSession() {
  return useQuery({
    queryKey: sessionQueryKey,
    queryFn: fetchSession,
    staleTime: 60_000,
  });
}

export function useSessionExpiry() {
  const queryClient = useQueryClient();

  useEffect(() => {
    function handleSessionExpired() {
      queryClient.setQueryData(sessionQueryKey, null);
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, [queryClient]);
}

function useSessionMutation(mutationFn) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      queryClient.setQueryData(sessionQueryKey, data);
    },
  });
}

export function useLogin() {
  return useSessionMutation(loginAccount);
}

export function useRegister() {
  return useSessionMutation(registerAccount);
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutAccount,
    onSuccess: () => {
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'auth' });
      queryClient.setQueryData(sessionQueryKey, null);
    },
  });
}
