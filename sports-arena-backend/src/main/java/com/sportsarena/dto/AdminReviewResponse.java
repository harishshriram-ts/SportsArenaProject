
package com.sportsarena.dto;

import java.time.LocalDateTime;

public record AdminReviewResponse(
        Long id,
        String userName,
        String userEmail,
        String arenaName,
        Integer rating,
        String comment,
        LocalDateTime createdAt
) {
}
