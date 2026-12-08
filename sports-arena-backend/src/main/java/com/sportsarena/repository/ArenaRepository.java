package com.sportsarena.repository;

import com.sportsarena.entity.Arena;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ArenaRepository extends JpaRepository<Arena, Long> {
    List<Arena> findByActiveTrue();
    List<Arena> findByActiveTrueAndSportTypeIgnoreCase(String sportType);
}
