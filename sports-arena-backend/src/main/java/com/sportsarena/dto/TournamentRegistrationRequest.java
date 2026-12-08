
package com.sportsarena.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record TournamentRegistrationRequest(

        @NotBlank(message = "Team name is required")
        @Size(max = 100, message = "Team name cannot exceed 100 characters")
        String teamName,

        @NotNull(message = "Team size is required")
        @Min(value = 1, message = "Team size must be at least 1")
        @Max(value = 100, message = "Team size cannot exceed 100")
        Integer teamSize,

        @NotBlank(message = "Captain name is required")
        @Size(max = 100, message = "Captain name cannot exceed 100 characters")
        String captainName,

        @NotBlank(message = "Contact number is required")
        @Pattern(
                regexp = "^\\+?[0-9]{10,15}$",
                message = "Enter a valid contact number (10-15 digits)"
        )
        String contactNumber
) {
}
