import { apiRequest } from './client.js';

export function generateBookingLink() {
  return apiRequest('/booking-links', { method: 'POST', body: {} });
}
