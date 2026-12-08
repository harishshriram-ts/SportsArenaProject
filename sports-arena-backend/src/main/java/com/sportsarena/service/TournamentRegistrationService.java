
package com.sportsarena.service;

import com.sportsarena.dto.TournamentRegistrationRequest;
import com.sportsarena.dto.TournamentRegistrationResponse;
import com.sportsarena.entity.Tournament;
import com.sportsarena.entity.TournamentRegistration;
import com.sportsarena.entity.User;
import com.sportsarena.repository.TournamentRegistrationRepository;
import com.sportsarena.repository.TournamentRepository;
import com.sportsarena.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class TournamentRegistrationService {

    private final TournamentRegistrationRepository registrationRepository;
    private final TournamentRepository tournamentRepository;
    private final UserRepository userRepository;

    public TournamentRegistrationService(
            TournamentRegistrationRepository registrationRepository,
            TournamentRepository tournamentRepository,
            UserRepository userRepository
    ) {
        this.registrationRepository = registrationRepository;
        this.tournamentRepository = tournamentRepository;
        this.userRepository = userRepository;
    }

    // Register a team for a tournament
    public TournamentRegistrationResponse register(
            Long tournamentId,
            Long userId,
            TournamentRegistrationRequest request
    ) {

        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Tournament not found"
                ));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        // Check tournament status
        if (!"UPCOMING".equalsIgnoreCase(tournament.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Registration is not available for this tournament"
            );
        }

        // Check registration deadline
        if (tournament.getRegistrationDeadline() != null &&
                tournament.getRegistrationDeadline().isBefore(LocalDate.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Registration deadline has passed"
            );
        }

        // Prevent duplicate registration by the same user
        if (registrationRepository.existsByTournamentIdAndUserId(
                tournamentId, userId
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already registered for this tournament"
            );
        }

        // Prevent duplicate team names
        if (registrationRepository.existsByTournamentIdAndTeamNameIgnoreCase(
                tournamentId, request.teamName()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This team name is already registered"
            );
        }

        // Count only pending and approved teams
        long registeredTeams =
                registrationRepository.countByTournamentIdAndStatusIn(
                        tournamentId,
                        List.of("PENDING", "APPROVED")
                );

        if (registeredTeams >= tournament.getMaxTeams()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tournament registration is full"
            );
        }

        // Create registration
        TournamentRegistration registration =
                new TournamentRegistration();

        registration.setTournament(tournament);
        registration.setUser(user);
        registration.setTeamName(request.teamName());
        registration.setTeamSize(request.teamSize());
        registration.setCaptainName(request.captainName());
        registration.setContactNumber(request.contactNumber());
        registration.setStatus("PENDING");

        TournamentRegistration saved =
                registrationRepository.save(registration);

        return convertToResponse(saved);
    }

    // Get registrations of the logged-in user
    @Transactional(readOnly = true)
    public List<TournamentRegistrationResponse> getMyRegistrations(
            Long userId
    ) {

        return registrationRepository.findByUserId(userId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Get all registrations for a particular tournament
    @Transactional(readOnly = true)
    public List<TournamentRegistrationResponse> getTournamentRegistrations(
            Long tournamentId
    ) {

        if (!tournamentRepository.existsById(tournamentId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Tournament not found"
            );
        }

        return registrationRepository.findByTournamentId(tournamentId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Admin approves or rejects a registration
    public TournamentRegistrationResponse updateRegistrationStatus(
            Long registrationId,
            String status
    ) {

        TournamentRegistration registration =
                registrationRepository.findById(registrationId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Registration not found"
                        ));

        // Validate requested status
        if (status == null ||
                (!status.trim().equalsIgnoreCase("APPROVED") &&
                        !status.trim().equalsIgnoreCase("REJECTED"))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status must be APPROVED or REJECTED"
            );
        }

        // Prevent updating an already processed registration
        if (!"PENDING".equalsIgnoreCase(registration.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This registration has already been processed"
            );
        }

        String updatedStatus = status.trim().toUpperCase();

        registration.setStatus(updatedStatus);

        TournamentRegistration saved =
                registrationRepository.save(registration);

        return convertToResponse(saved);
    }

    // Convert entity into response DTO
    private TournamentRegistrationResponse convertToResponse(
            TournamentRegistration registration
    ) {

        return new TournamentRegistrationResponse(
                registration.getId(),
                registration.getTournament().getId(),
                registration.getTournament().getName(),
                registration.getTeamName(),
                registration.getTeamSize(),
                registration.getCaptainName(),
                registration.getContactNumber(),
                registration.getStatus(),
                registration.getRegisteredAt()
        );
    }
}
