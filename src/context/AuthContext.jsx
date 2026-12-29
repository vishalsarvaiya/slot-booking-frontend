import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getCurrentUser, loginAccount, logoutAccount, registerAccount } from '../api/auth.js';
import { ApiError, SESSION_EXPIRED_EVENT } from '../api/client.js';

const AuthContext = createContext(null);

const loadingState = {
  status: 'loading',
  user: null,
  meta: null,
  error: null,
};

export function AuthProvider({ children }) {
  const [state, setState] = useState(loadingState);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    getCurrentUser(controller.signal)
      .then((data) => {
        if (active) {
          setState({ status: 'authenticated', user: data.user, meta: data.meta, error: null });
        }
      })
      .catch((error) => {
        if (!active || error?.name === 'AbortError') {
          return;
        }

        if (error instanceof ApiError && error.status === 401) {
          setState({ status: 'unauthenticated', user: null, meta: null, error: null });
          return;
        }

        setState({
          status: 'error',
          user: null,
          meta: null,
          error: error?.message || 'We could not check your session. Please try again.',
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt]);

  useEffect(() => {
    function handleSessionExpired() {
      setState({ status: 'unauthenticated', user: null, meta: null, error: null });
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, []);

  const retry = useCallback(() => {
    setState(loadingState);
    setAttempt((value) => value + 1);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginAccount(credentials);
    setState({ status: 'authenticated', user: data.user, meta: data.meta, error: null });
    return data.user;
  }, []);

  const register = useCallback(async (details) => {
    const data = await registerAccount(details);
    setState({ status: 'authenticated', user: data.user, meta: data.meta, error: null });
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await logoutAccount();
    setState({ status: 'unauthenticated', user: null, meta: null, error: null });
  }, []);

  const value = useMemo(
    () => ({ ...state, login, register, logout, retry }),
    [state, login, register, logout, retry],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }

  return context;
}
