
package com.sportsarena.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public final class TournamentDtos {

    private TournamentDtos() {
    }

    // Data received from frontend
    public record TournamentRequest(

            @NotBlank
            String name,

            @NotBlank
            String sportType,

            String description,

            @NotBlank
            String location,

            @NotNull
            LocalDate startDate,

            @NotNull
            LocalDate endDate,

            LocalDate registrationDeadline,

            @NotNull
            @DecimalMin("0.00")
            BigDecimal entryFee,

            String prizeDetails,

            @NotNull
            @Min(2)
            Integer maxTeams
    ) {
    }

    // Data sent to frontend
    public record TournamentResponse(
            Long id,
            String name,
            String sportType,
            String description,
            String location,
            LocalDate startDate,
            LocalDate endDate,
            LocalDate registrationDeadline,
            BigDecimal entryFee,
            String prizeDetails,
            Integer maxTeams,
            String status
    ) {
    }
}
