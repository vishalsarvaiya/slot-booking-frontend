const API_BASE = '/api';

export const SESSION_EXPIRED_EVENT = 'slotwise:session-expired';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'REQUEST_FAILED', details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  const options = {
    method,
    credentials: 'same-origin',
    headers,
    signal,
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error;
    }
    throw new ApiError('We could not reach the server. Check your connection and try again.', {
      code: 'NETWORK_ERROR',
    });
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error;
    }
  }

  if (!response.ok) {
    const apiError = payload?.error;
    const fallbackMessage =
      response.status >= 500
        ? 'The server ran into a problem. Please try again.'
        : 'The request could not be completed. Please try again.';

    if (
      response.status === 401 &&
      (apiError?.code === 'AUTH_REQUIRED' || apiError?.code === 'SESSION_INVALID')
    ) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }

    throw new ApiError(apiError?.message || fallbackMessage, {
      status: response.status,
      code: apiError?.code || 'REQUEST_FAILED',
      details: apiError?.details,
    });
  }

  if (!payload?.success) {
    throw new ApiError('The server returned an unexpected response. Please try again.', {
      status: response.status,
      code: 'INVALID_RESPONSE',
    });
  }

  return payload.data;
}
