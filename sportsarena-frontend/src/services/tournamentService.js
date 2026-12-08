import api from './api';

// Every tournament endpoint requires a signed-in user (SecurityConfig: anyRequest().authenticated()).
export const listTournaments = () => api.get('/tournaments').then((r) => r.data);
export const getTournament = (id) => api.get(`/tournaments/${id}`).then((r) => r.data);

// Admin only. TournamentRequest: { name, sportType, description, location, startDate, endDate,
// registrationDeadline, entryFee, prizeDetails, maxTeams }
export const createTournament = (payload) => api.post('/tournaments', payload).then((r) => r.data);
export const updateTournament = (id, payload) =>
  api.put(`/tournaments/${id}`, payload).then((r) => r.data);
export const deleteTournament = (id) => api.delete(`/tournaments/${id}`).then((r) => r.data);

// TournamentRegistrationRequest: { teamName, teamSize, captainName, contactNumber }
export const registerTeam = (tournamentId, payload) =>
  api.post(`/tournament-registrations/${tournamentId}`, payload).then((r) => r.data);

export const getMyRegistrations = () => api.get('/tournament-registrations/my').then((r) => r.data);

// Admin only
export const getTournamentRegistrations = (tournamentId) =>
  api.get(`/tournament-registrations/tournament/${tournamentId}`).then((r) => r.data);

// status: 'APPROVED' | 'REJECTED', sent as a query parameter (not a body)
export const updateRegistrationStatus = (registrationId, status) =>
  api
    .put(`/tournament-registrations/admin/${registrationId}/status`, null, { params: { status } })
    .then((r) => r.data);
