import api from './api';

// POST /auth/register -> { token, id, name, email, role }
export const register = (payload) => api.post('/auth/register', payload).then((r) => r.data);

// POST /auth/login -> { token, id, name, email, role }
export const login = (payload) => api.post('/auth/login', payload).then((r) => r.data);
