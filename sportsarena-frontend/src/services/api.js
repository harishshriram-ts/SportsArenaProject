import axios from 'axios';
import { API_BASE_URL } from '../config';
import { readStoredAuth } from '../utils/authStorage';

export { getErrorMessage } from '../utils/errors';

// One Axios instance for the whole app.
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach the JWT as "Authorization: Bearer <token>" (the format JwtAuthFilter expects).
api.interceptors.request.use((config) => {
  const stored = readStoredAuth();
  if (stored?.token) {
    config.headers.Authorization = `Bearer ${stored.token}`;
  }
  return config;
});

// A 401 from a protected endpoint means the token is missing, expired or invalid.
// AuthContext listens for this event and signs the user out.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && !url.startsWith('/auth/') && readStoredAuth()?.token) {
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }
    return Promise.reject(error);
  }
);

export default api;
