import api from './api';

// GET /arenas?sport=Football  (public). Returns Arena entities:
// { id, name, sportType, location, description, pricePerHour, openTime, closeTime, imageUrl, active }
export const listArenas = (sport) =>
  api.get('/arenas', { params: sport ? { sport } : undefined }).then((r) => r.data);

export const getArena = (id) => api.get(`/arenas/${id}`).then((r) => r.data);

// GET /arenas/{id}/availability?date=YYYY-MM-DD -> [{ startTime, endTime, status }]
// One-hour slots between openTime and closeTime. status is null when free, else PENDING or CONFIRMED.
export const getAvailability = (id, date) =>
  api.get(`/arenas/${id}/availability`, { params: { date } }).then((r) => r.data);

// Admin only. ArenaRequest: { name, sportType, location, description, pricePerHour, openTime, closeTime, imageUrl }
export const createArena = (payload) => api.post('/arenas', payload).then((r) => r.data);
export const updateArena = (id, payload) => api.put(`/arenas/${id}`, payload).then((r) => r.data);
export const deleteArena = (id) => api.delete(`/arenas/${id}`).then((r) => r.data); // 204, soft delete

// Reviews: GET is public, POST needs a signed-in user. ReviewRequest: { rating 1-5, comment }
export const listReviews = (arenaId) => api.get(`/arenas/${arenaId}/reviews`).then((r) => r.data);
export const createReview = (arenaId, payload) =>
  api.post(`/arenas/${arenaId}/reviews`, payload).then((r) => r.data);
