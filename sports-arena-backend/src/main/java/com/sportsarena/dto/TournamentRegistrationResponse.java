
package com.sportsarena.dto;

import java.time.LocalDateTime;

public record TournamentRegistrationResponse(
        Long id,
        Long tournamentId,
        String tournamentName,
        String teamName,
        Integer teamSize,
        String captainName,
        String contactNumber,
        String status,
        LocalDateTime registeredAt
) {}
