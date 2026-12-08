import api from './api';

// Body: { arenaId, date: 'YYYY-MM-DD', startTime: 'HH:mm', endTime: 'HH:mm' }
export const createBooking = (payload) => api.post('/bookings', payload).then((r) => r.data);

export const getMyBookings = () => api.get('/bookings/my').then((r) => r.data);

export const cancelBooking = (id) => api.put(`/bookings/${id}/cancel`).then((r) => r.data);

// Admin only
export const getAllBookings = () => api.get('/bookings').then((r) => r.data);
export const confirmBooking = (id) => api.put(`/bookings/${id}/confirm`).then((r) => r.data);
