// Mirrors `app.booking.hold-minutes` in the backend application.properties.
export const BOOKING_HOLD_MINUTES = 15;

// Enum values taken from the backend (BookingStatus, Role, tournament registration status).
export const BOOKING_STATUS = { PENDING: 'PENDING', CONFIRMED: 'CONFIRMED', CANCELLED: 'CANCELLED' };
export const REGISTRATION_STATUS = { PENDING: 'PENDING', APPROVED: 'APPROVED', REJECTED: 'REJECTED' };
export const ROLES = { USER: 'USER', ADMIN: 'ADMIN' };

// Suggestions only; the backend accepts any non-blank sport text.
export const SPORT_SUGGESTIONS = ['Football', 'Cricket', 'Badminton', 'Basketball', 'Tennis', 'Volleyball', 'Table Tennis', 'Swimming'];
