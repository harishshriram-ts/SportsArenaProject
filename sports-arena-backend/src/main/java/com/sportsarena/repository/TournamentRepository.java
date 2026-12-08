
package com.sportsarena.repository;

import com.sportsarena.entity.Tournament;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TournamentRepository extends JpaRepository<Tournament, Long> {

    List<Tournament> findBySportTypeIgnoreCase(String sportType);

    List<Tournament> findByStatusIgnoreCase(String status);

    List<Tournament> findByLocationContainingIgnoreCase(String location);
}
