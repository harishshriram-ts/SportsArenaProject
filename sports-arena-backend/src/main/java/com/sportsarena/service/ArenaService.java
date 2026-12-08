package com.sportsarena.service;

import com.sportsarena.dto.Dtos.ArenaRequest;
import com.sportsarena.entity.Arena;
import com.sportsarena.exception.ApiException;
import com.sportsarena.repository.ArenaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ArenaService {

    private final ArenaRepository arenaRepository;

    public ArenaService(ArenaRepository arenaRepository) {
        this.arenaRepository = arenaRepository;
    }

    public List<Arena> list(String sport) {
        if (sport != null && !sport.isBlank()) {
            return arenaRepository.findByActiveTrueAndSportTypeIgnoreCase(sport);
        }
        return arenaRepository.findByActiveTrue();
    }

    public Arena get(Long id) {
        return arenaRepository.findById(id)
                .filter(Arena::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Arena not found"));
    }

    public Arena create(ArenaRequest req) {
        return arenaRepository.save(apply(new Arena(), req));
    }

    public Arena update(Long id, ArenaRequest req) {
        return arenaRepository.save(apply(get(id), req));
    }

    /** Soft delete so old bookings keep their arena reference. */
    public void delete(Long id) {
        Arena a = get(id);
        a.setActive(false);
        arenaRepository.save(a);
    }

    private Arena apply(Arena a, ArenaRequest r) {
        if (!r.closeTime().isAfter(r.openTime())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Close time must be after open time");
        }
        a.setName(r.name());
        a.setSportType(r.sportType());
        a.setLocation(r.location());
        a.setDescription(r.description());
        a.setPricePerHour(r.pricePerHour());
        a.setOpenTime(r.openTime());
        a.setCloseTime(r.closeTime());
        a.setImageUrl(r.imageUrl());
        return a;
    }
}
