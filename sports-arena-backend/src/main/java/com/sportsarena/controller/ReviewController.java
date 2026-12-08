
package com.sportsarena.controller;

import com.sportsarena.dto.Dtos.ReviewRequest;
import com.sportsarena.dto.Dtos.ReviewResponse;
import com.sportsarena.entity.User;
import com.sportsarena.service.ReviewService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/arenas/{arenaId}/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    // Get all reviews for an arena
    @GetMapping
    public List<ReviewResponse> getReviews(@PathVariable Long arenaId) {
        return reviewService.getArenaReviews(arenaId);
    }

    // Create a review
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse createReview(
            @PathVariable Long arenaId,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody ReviewRequest request) {

        return reviewService.createReview(user, arenaId, request);
    }
}
