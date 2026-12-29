import { apiRequest } from './client.js';

export function getPublicBookingLink(token, signal) {
  return apiRequest(`/public/booking-links/${encodeURIComponent(token)}`, { signal });
}

export function createPublicBooking(token, payload) {
  return apiRequest(`/public/booking-links/${encodeURIComponent(token)}/bookings`, {
    method: 'POST',
    body: payload,
  });
}
