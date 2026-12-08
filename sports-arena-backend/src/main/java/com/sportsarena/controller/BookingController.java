
package com.sportsarena.controller;

import com.sportsarena.dto.Dtos.BookingRequest;
import com.sportsarena.dto.Dtos.BookingResponse;
import com.sportsarena.dto.Dtos.SlotResponse;
import com.sportsarena.entity.User;
import com.sportsarena.service.BookingService;

import jakarta.validation.Valid;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // CREATE BOOKING
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse create(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody BookingRequest req
    ) {
        return bookingService.create(user, req);
    }

    // GET LOGGED-IN USER BOOKINGS
    @GetMapping("/my")
    public List<BookingResponse> mine(
            @AuthenticationPrincipal User user
    ) {
        return bookingService.myBookings(user);
    }

    // CANCEL BOOKING
    @PutMapping("/{id}/cancel")
    public BookingResponse cancel(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        return bookingService.cancel(user, id);
    }

    // ADMIN CONFIRM BOOKING
    @PutMapping("/{id}/confirm")
    @PreAuthorize("hasRole('ADMIN')")
    public BookingResponse confirm(
            @PathVariable Long id
    ) {
        return bookingService.confirmBooking(id);
    }

    // GET ALL BOOKINGS (ADMIN ONLY)
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<BookingResponse> all() {
        return bookingService.allBookings();
    }

    // GET ARENA BOOKED SLOTS
    @GetMapping("/arena/{arenaId}/slots")
    public List<SlotResponse> bookedSlots(
            @PathVariable Long arenaId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {
        return bookingService.bookedSlots(arenaId, date);
    }
}
