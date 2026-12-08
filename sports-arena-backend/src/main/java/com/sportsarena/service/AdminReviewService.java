
package com.sportsarena.service;

import com.sportsarena.dto.AdminReviewResponse;
import com.sportsarena.entity.Review;
import com.sportsarena.exception.ApiException;
import com.sportsarena.repository.ReviewRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminReviewService {

    private final ReviewRepository reviewRepository;

    public AdminReviewService(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminReviewResponse> getAllReviews() {

        return reviewRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public void deleteReview(Long id) {

        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Review not found"
                ));

        reviewRepository.delete(review);
    }

    private AdminReviewResponse toResponse(Review review) {

        return new AdminReviewResponse(
                review.getId(),
                review.getUser().getName(),
                review.getUser().getEmail(),
                review.getArena().getName(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt()
        );
    }
}
