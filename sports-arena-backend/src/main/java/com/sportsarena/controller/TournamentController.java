
package com.sportsarena.controller;

import com.sportsarena.dto.TournamentDtos.TournamentRequest;
import com.sportsarena.dto.TournamentDtos.TournamentResponse;
import com.sportsarena.service.TournamentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tournaments")
@CrossOrigin(origins = "http://localhost:5173")
public class TournamentController {

    private final TournamentService tournamentService;

    public TournamentController(TournamentService tournamentService) {
        this.tournamentService = tournamentService;
    }

    // Get all tournaments
    @GetMapping
    public List<TournamentResponse> getAllTournaments() {
        return tournamentService.getAllTournaments();
    }

    // Get tournament by ID
    @GetMapping("/{id}")
    public TournamentResponse getTournamentById(@PathVariable Long id) {
        return tournamentService.getTournamentById(id);
    }

    // Create tournament - ADMIN only
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public TournamentResponse createTournament(
            @Valid @RequestBody TournamentRequest request
    ) {
        return tournamentService.createTournament(request);
    }

    // Update tournament - ADMIN only
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public TournamentResponse updateTournament(
            @PathVariable Long id,
            @Valid @RequestBody TournamentRequest request
    ) {
        return tournamentService.updateTournament(id, request);
    }

    // Delete tournament - ADMIN only
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteTournament(@PathVariable Long id) {
        tournamentService.deleteTournament(id);
        return "Tournament deleted successfully";
    }
}
