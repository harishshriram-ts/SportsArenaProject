import { API_BASE_URL } from '../config';

const STATUS_MESSAGES = {
  400: 'The request was not accepted. Check the details you entered.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to do that.',
  404: 'We could not find what you were looking for.',
  409: 'This conflicts with something that already exists.',
  500: 'The server hit an error while handling this request.',
};

/**
 * Turns an Axios error into a user-facing message.
 * The backend returns { message } for its own exceptions and validation errors.
 * Tournament endpoints use ResponseStatusException, where Spring Boot's default
 * error body has an empty message, so we fall back to status-based text.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  if (!error.response) {
    return `Cannot reach the SportsArena server at ${API_BASE_URL}. Check that the backend is running.`;
  }
  const { status, data } = error.response;
  const message = typeof data === 'string' ? (data.trim().startsWith('<') ? '' : data) : data?.message;
  if (message && String(message).trim()) return String(message);
  return STATUS_MESSAGES[status] || fallback;
}
