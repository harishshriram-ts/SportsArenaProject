package com.sportsarena.controller;

import com.sportsarena.dto.Dtos.ArenaRequest;
import com.sportsarena.dto.Dtos.SlotResponse;
import com.sportsarena.entity.Arena;
import com.sportsarena.service.ArenaService;
import com.sportsarena.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/arenas")
public class ArenaController {

    private final ArenaService arenaService;
    private final BookingService bookingService;

    public ArenaController(ArenaService arenaService, BookingService bookingService) {
        this.arenaService = arenaService;
        this.bookingService = bookingService;
    }

    @GetMapping
    public List<Arena> list(@RequestParam(required = false) String sport) {
        return arenaService.list(sport);
    }

    @GetMapping("/{id}")
    public Arena get(@PathVariable Long id) {
        return arenaService.get(id);
    }

    @GetMapping("/{id}/availability")
    public List<SlotResponse> availability(@PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return bookingService.bookedSlots(id, date);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public Arena create(@Valid @RequestBody ArenaRequest req) {
        return arenaService.create(req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Arena update(@PathVariable Long id, @Valid @RequestBody ArenaRequest req) {
        return arenaService.update(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        arenaService.delete(id);
    }
}
