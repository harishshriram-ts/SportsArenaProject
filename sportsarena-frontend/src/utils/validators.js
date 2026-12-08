// Client-side checks. Each validator returns { field: message } and an empty object when valid.
// Rules mirror the backend DTO annotations (Dtos.java, TournamentDtos.java,
// TournamentRegistrationRequest.java) so users see problems before the request is sent.
import { timeToMinutes } from './format';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// TournamentRegistrationRequest.contactNumber: ^\+?[0-9]{10,15}$
export const PHONE_RE = /^\+?[0-9]{10,15}$/;

const blank = (v) => v === undefined || v === null || String(v).trim() === '';
const isUrl = (v) => /^https?:\/\/\S+$/i.test(v);

export function validateLogin({ email, password }) {
  const e = {};
  if (blank(email)) e.email = 'Enter your email address.';
  else if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address.';
  if (blank(password)) e.password = 'Enter your password.';
  return e;
}

export function validateRegister({ name, email, password, confirm }) {
  const e = {};
  if (blank(name)) e.name = 'Enter your full name.';
  if (blank(email)) e.email = 'Enter your email address.';
  else if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address.';
  if (blank(password)) e.password = 'Choose a password.';
  else if (password.length < 6) e.password = 'Password must be at least 6 characters.';
  if (blank(confirm)) e.confirm = 'Re-enter your password.';
  else if (confirm !== password) e.confirm = 'Passwords do not match.';
  return e;
}

export function validateArena(f) {
  const e = {};
  if (blank(f.name)) e.name = 'Enter the arena name.';
  if (blank(f.sportType)) e.sportType = 'Enter the sport.';
  if (blank(f.location)) e.location = 'Enter the location.';
  if (blank(f.pricePerHour)) e.pricePerHour = 'Enter the hourly price.';
  else if (!(Number(f.pricePerHour) > 0)) e.pricePerHour = 'Price must be greater than 0.';
  if (blank(f.openTime)) e.openTime = 'Choose an opening time.';
  if (blank(f.closeTime)) e.closeTime = 'Choose a closing time.';
  if (!e.openTime && !e.closeTime && timeToMinutes(f.closeTime) <= timeToMinutes(f.openTime)) {
    e.closeTime = 'Closing time must be after opening time.';
  }
  if (!blank(f.description) && f.description.length > 1000) e.description = 'Keep the description under 1000 characters.';
  if (!blank(f.imageUrl)) {
    if (!isUrl(f.imageUrl.trim())) e.imageUrl = 'Enter a full image link starting with http:// or https://.';
    else if (f.imageUrl.trim().length > 255) e.imageUrl = 'Image link must be under 255 characters.';
  }
  return e;
}

export function validateTournament(f) {
  const e = {};
  if (blank(f.name)) e.name = 'Enter the tournament name.';
  if (blank(f.sportType)) e.sportType = 'Enter the sport.';
  if (blank(f.location)) e.location = 'Enter the location.';
  if (blank(f.startDate)) e.startDate = 'Choose a start date.';
  if (blank(f.endDate)) e.endDate = 'Choose an end date.';
  if (!e.startDate && !e.endDate && f.endDate < f.startDate) e.endDate = 'End date cannot be before the start date.';
  if (!blank(f.registrationDeadline) && !e.startDate && f.registrationDeadline > f.startDate) {
    e.registrationDeadline = 'Registration should close on or before the start date.';
  }
  if (blank(f.entryFee)) e.entryFee = 'Enter the entry fee (0 for free).';
  else if (!(Number(f.entryFee) >= 0)) e.entryFee = 'Entry fee cannot be negative.';
  if (blank(f.maxTeams)) e.maxTeams = 'Enter the maximum number of teams.';
  else if (!Number.isInteger(Number(f.maxTeams)) || Number(f.maxTeams) < 2) e.maxTeams = 'At least 2 teams are required.';
  if (!blank(f.description) && f.description.length > 1000) e.description = 'Keep the description under 1000 characters.';
  if (!blank(f.prizeDetails) && f.prizeDetails.length > 255) e.prizeDetails = 'Keep prize details under 255 characters.';
  return e;
}

export function validateTeamRegistration(f) {
  const e = {};
  if (blank(f.teamName)) e.teamName = 'Enter your team name.';
  else if (f.teamName.trim().length > 100) e.teamName = 'Team name cannot exceed 100 characters.';
  if (blank(f.teamSize)) e.teamSize = 'Enter how many players are on the team.';
  else if (!Number.isInteger(Number(f.teamSize)) || Number(f.teamSize) < 1 || Number(f.teamSize) > 100) {
    e.teamSize = 'Team size must be a whole number from 1 to 100.';
  }
  if (blank(f.captainName)) e.captainName = 'Enter the captain’s name.';
  else if (f.captainName.trim().length > 100) e.captainName = 'Captain name cannot exceed 100 characters.';
  if (blank(f.contactNumber)) e.contactNumber = 'Enter a contact number.';
  else if (!PHONE_RE.test(f.contactNumber.trim())) e.contactNumber = 'Use 10 to 15 digits, with an optional leading +. No spaces.';
  return e;
}

export function validateReview({ rating, comment }) {
  const e = {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) e.rating = 'Choose a rating from 1 to 5 stars.';
  if (comment && comment.length > 1000) e.comment = 'Keep your comment under 1000 characters.';
  return e;
}
