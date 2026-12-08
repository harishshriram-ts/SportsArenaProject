
package com.sportsarena.controller;

import com.sportsarena.entity.User;
import com.sportsarena.dto.TournamentRegistrationRequest;
import com.sportsarena.dto.TournamentRegistrationResponse;
import com.sportsarena.service.TournamentRegistrationService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tournament-registrations")
public class TournamentRegistrationController {

    private final TournamentRegistrationService
            tournamentRegistrationService;

    public TournamentRegistrationController(
            TournamentRegistrationService tournamentRegistrationService
    ) {
        this.tournamentRegistrationService =
                tournamentRegistrationService;
    }

    // USER: Register a team
    @PostMapping("/{tournamentId}")
    public ResponseEntity<TournamentRegistrationResponse> register(
            @PathVariable Long tournamentId,
            @Valid @RequestBody TournamentRegistrationRequest request,
            Authentication authentication
    ) {

        Long userId = getUserId(authentication);

        TournamentRegistrationResponse response =
                tournamentRegistrationService.register(
                        tournamentId,
                        userId,
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // USER: Get own registrations
    @GetMapping("/my")
    public ResponseEntity<List<TournamentRegistrationResponse>>
    getMyRegistrations(Authentication authentication) {

        Long userId = getUserId(authentication);

        return ResponseEntity.ok(
                tournamentRegistrationService.getMyRegistrations(userId)
        );
    }

    // ADMIN: Get registrations of a tournament
    @GetMapping("/tournament/{tournamentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<TournamentRegistrationResponse>>
    getTournamentRegistrations(
            @PathVariable Long tournamentId
    ) {

        return ResponseEntity.ok(
                tournamentRegistrationService
                        .getTournamentRegistrations(tournamentId)
        );
    }

    // ADMIN: Approve or reject registration
    @PutMapping("/admin/{registrationId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TournamentRegistrationResponse>
    updateRegistrationStatus(
            @PathVariable Long registrationId,
            @RequestParam String status
    ) {

        return ResponseEntity.ok(
                tournamentRegistrationService.updateRegistrationStatus(
                        registrationId,
                        status
                )
        );
    }

    // Extract authenticated user ID
    private Long getUserId(Authentication authentication) {

        if (authentication == null ||
                authentication.getPrincipal() == null) {
            throw new RuntimeException("User is not authenticated");
        }

        Object principal = authentication.getPrincipal();

        if (principal instanceof User user) {
            return user.getId();
        }

        if (principal instanceof String userId) {
            try {
                return Long.parseLong(userId);
            } catch (NumberFormatException exception) {
                throw new RuntimeException(
                        "Invalid authenticated user ID"
                );
            }
        }

        throw new RuntimeException(
                "Unable to identify logged-in user"
        );
    }
}
