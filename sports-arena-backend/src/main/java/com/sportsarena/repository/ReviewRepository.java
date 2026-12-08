
package com.sportsarena.repository;

import com.sportsarena.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByArenaId(Long arenaId);

    boolean existsByUserIdAndArenaId(Long userId, Long arenaId);
}
