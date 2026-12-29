import { apiRequest } from './client.js';

export function registerAccount(credentials) {
  return apiRequest('/auth/register', { method: 'POST', body: credentials });
}

export function loginAccount(credentials) {
  return apiRequest('/auth/login', { method: 'POST', body: credentials });
}

export function logoutAccount() {
  return apiRequest('/auth/logout', { method: 'POST' });
}

export function getCurrentUser(signal) {
  return apiRequest('/auth/me', { signal });
}
