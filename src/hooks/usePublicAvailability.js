import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../api/client.js';
import { getPublicBookingLink } from '../api/publicBooking.js';

const initialSyncState = { refreshing: false, error: '' };

export function usePublicAvailability(token) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const [sync, setSync] = useState(initialSyncState);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    getPublicBookingLink(token, controller.signal)
      .then((data) => {
        if (active) {
          setState({ status: 'ready', data, error: null });
        }
      })
      .catch((error) => {
        if (!active || error?.name === 'AbortError') {
          return;
        }

        if (error instanceof ApiError && error.status === 404) {
          setState({ status: 'notFound', data: null, error: null });
          return;
        }

        setState({
          status: 'error',
          data: null,
          error: error?.message || 'We could not load this booking page. Please try again.',
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [token, attempt]);

  const reload = useCallback(() => {
    setState({ status: 'loading', data: null, error: null });
    setSync(initialSyncState);
    setAttempt((value) => value + 1);
  }, []);

  const refresh = useCallback(async () => {
    setSync({ refreshing: true, error: '' });

    try {
      const data = await getPublicBookingLink(token);
      setState({ status: 'ready', data, error: null });
      setSync({ refreshing: false, error: '' });
      return data;
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setState({ status: 'notFound', data: null, error: null });
        setSync({ refreshing: false, error: '' });
        return null;
      }

      setSync({
        refreshing: false,
        error: error?.message || 'We could not refresh the open times. Please try again.',
      });
      return null;
    }
  }, [token]);

  return {
    ...state,
    refreshing: sync.refreshing,
    refreshError: sync.error,
    reload,
    refresh,
  };
}
