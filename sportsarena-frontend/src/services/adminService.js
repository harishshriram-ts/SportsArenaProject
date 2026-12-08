import api from './api';

// GET /admin/dashboard -> { totalUsers, totalArenas, totalBookings, pendingBookings,
//   confirmedBookings, cancelledBookings, totalRevenue }
export const getDashboard = () => api.get('/admin/dashboard').then((r) => r.data);

// GET /admin/stats -> same fields; totalArenas counts only active arenas.
export const getStats = () => api.get('/admin/stats').then((r) => r.data);

// -> [{ id, name, email, phone, role }]
export const getUsers = () => api.get('/admin/users').then((r) => r.data);

// -> [{ id, userName, userEmail, arenaName, rating, comment, createdAt }]
export const getReviews = () => api.get('/admin/reviews').then((r) => r.data);
export const deleteReview = (id) => api.delete(`/admin/reviews/${id}`).then((r) => r.data);
