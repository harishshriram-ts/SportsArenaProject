
package com.sportsarena.service;

import com.sportsarena.dto.Dtos.ReviewRequest;
import com.sportsarena.dto.Dtos.ReviewResponse;
import com.sportsarena.entity.Arena;
import com.sportsarena.entity.Review;
import com.sportsarena.entity.User;
import com.sportsarena.exception.ApiException;
import com.sportsarena.repository.ArenaRepository;
import com.sportsarena.repository.ReviewRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ArenaRepository arenaRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            ArenaRepository arenaRepository) {
        this.reviewRepository = reviewRepository;
        this.arenaRepository = arenaRepository;
    }

    @Transactional
    public ReviewResponse createReview(User user, Long arenaId, ReviewRequest request) {

        Arena arena = arenaRepository.findById(arenaId)
                .orElseThrow(() ->
                        new ApiException(HttpStatus.NOT_FOUND, "Arena not found"));

        if (reviewRepository.existsByUserIdAndArenaId(user.getId(), arenaId)) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "You have already reviewed this arena");
        }

        Review review = new Review();
        review.setUser(user);
        review.setArena(arena);
        review.setRating(request.rating());
        review.setComment(request.comment());

        return toResponse(reviewRepository.save(review));
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getArenaReviews(Long arenaId) {

        if (!arenaRepository.existsById(arenaId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Arena not found");
        }

        return reviewRepository.findByArenaId(arenaId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ReviewResponse toResponse(Review review) {
        return new ReviewResponse(
                review.getId(),
                review.getArena().getId(),
                review.getArena().getName(),
                review.getUser().getName(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt()
        );
    }
}
