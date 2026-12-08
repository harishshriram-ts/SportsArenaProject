
package com.sportsarena.service;

import com.sportsarena.dto.TournamentDtos.TournamentRequest;
import com.sportsarena.dto.TournamentDtos.TournamentResponse;
import com.sportsarena.entity.Tournament;
import com.sportsarena.repository.TournamentRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class TournamentService {

    private final TournamentRepository tournamentRepository;

    public TournamentService(TournamentRepository tournamentRepository) {
        this.tournamentRepository = tournamentRepository;
    }

    // Get all tournaments
    @Transactional(readOnly = true)
    public List<TournamentResponse> getAllTournaments() {
        return tournamentRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get tournament by ID
    @Transactional(readOnly = true)
    public TournamentResponse getTournamentById(Long id) {
        Tournament tournament = findTournament(id);
        return toResponse(tournament);
    }

    // Create tournament
    @Transactional
    public TournamentResponse createTournament(TournamentRequest request) {

        validateDates(request);

        Tournament tournament = new Tournament();

        updateTournament(tournament, request);

        tournament.setStatus("UPCOMING");

        Tournament saved = tournamentRepository.save(tournament);

        return toResponse(saved);
    }

    // Update tournament
    @Transactional
    public TournamentResponse updateTournament(
            Long id,
            TournamentRequest request
    ) {
        validateDates(request);

        Tournament tournament = findTournament(id);

        updateTournament(tournament, request);

        return toResponse(tournamentRepository.save(tournament));
    }

    // Delete tournament
    @Transactional
    public void deleteTournament(Long id) {
        Tournament tournament = findTournament(id);
        tournamentRepository.delete(tournament);
    }

    // Update tournament fields
    private void updateTournament(
            Tournament tournament,
            TournamentRequest request
    ) {
        tournament.setName(request.name());
        tournament.setSportType(request.sportType());
        tournament.setDescription(request.description());
        tournament.setLocation(request.location());
        tournament.setStartDate(request.startDate());
        tournament.setEndDate(request.endDate());
        tournament.setRegistrationDeadline(request.registrationDeadline());
        tournament.setEntryFee(request.entryFee());
        tournament.setPrizeDetails(request.prizeDetails());
        tournament.setMaxTeams(request.maxTeams());
    }

    // Validate tournament dates
    private void validateDates(TournamentRequest request) {

        if (request.endDate().isBefore(request.startDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End date cannot be before start date"
            );
        }

        if (request.registrationDeadline() != null
                && request.registrationDeadline().isAfter(request.startDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Registration deadline cannot be after tournament start date"
            );
        }
    }

    // Find tournament
    private Tournament findTournament(Long id) {
        return tournamentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Tournament not found"
                ));
    }

    // Convert entity to response DTO
    private TournamentResponse toResponse(Tournament tournament) {

        return new TournamentResponse(
                tournament.getId(),
                tournament.getName(),
                tournament.getSportType(),
                tournament.getDescription(),
                tournament.getLocation(),
                tournament.getStartDate(),
                tournament.getEndDate(),
                tournament.getRegistrationDeadline(),
                tournament.getEntryFee(),
                tournament.getPrizeDetails(),
                tournament.getMaxTeams(),
                tournament.getStatus()
        );
    }
}
