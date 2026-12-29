import { apiRequest } from './client.js';

export function saveAvailability(payload) {
  return apiRequest('/availability', { method: 'POST', body: payload });
}
