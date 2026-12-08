
package com.sportsarena.repository;

import com.sportsarena.entity.TournamentRegistration;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TournamentRegistrationRepository
        extends JpaRepository<TournamentRegistration, Long> {

    List<TournamentRegistration> findByUserId(Long userId);

    List<TournamentRegistration> findByTournamentId(Long tournamentId);

    boolean existsByTournamentIdAndUserId(
            Long tournamentId,
            Long userId
    );

    boolean existsByTournamentIdAndTeamNameIgnoreCase(
            Long tournamentId,
            String teamName
    );

    long countByTournamentId(Long tournamentId);

    long countByTournamentIdAndStatusIn(
            Long tournamentId,
            List<String> statuses
    );
}
