
package com.sportsarena.service;

import com.sportsarena.dto.Dtos.BookingRequest;
import com.sportsarena.dto.Dtos.BookingResponse;
import com.sportsarena.dto.Dtos.SlotResponse;
import com.sportsarena.entity.*;
import com.sportsarena.exception.ApiException;
import com.sportsarena.repository.BookingRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ArenaService arenaService;
    private final long holdMinutes;

    public BookingService(
            BookingRepository bookingRepository,
            ArenaService arenaService,
            @Value("${app.booking.hold-minutes}") long holdMinutes
    ) {
        this.bookingRepository = bookingRepository;
        this.arenaService = arenaService;
        this.holdMinutes = holdMinutes;
    }

    // VALIDATE BOOKING DATE: TODAY TO ONE MONTH ONLY
    private void validateBookingDate(LocalDate date) {

        if (date == null) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Booking date is required"
            );
        }

        LocalDate today = LocalDate.now();
        LocalDate maximumDate = today.plusMonths(1);

        if (date.isBefore(today)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot book a date in the past"
            );
        }

        if (date.isAfter(maximumDate)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Bookings are allowed only within the next one month. Last available date: "
                            + maximumDate
            );
        }
    }

    // CREATE BOOKING
    @Transactional
    public BookingResponse create(User user, BookingRequest req) {

        // Backend date validation
        validateBookingDate(req.date());

        Arena arena = arenaService.get(req.arenaId());

        LocalTime start = req.startTime();
        LocalTime end = req.endTime();

        if (!end.isAfter(start)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "End time must be after start time"
            );
        }

        if (start.isBefore(arena.getOpenTime())
                || end.isAfter(arena.getCloseTime())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Arena is open only between "
                            + arena.getOpenTime()
                            + " and "
                            + arena.getCloseTime()
            );
        }

        if (req.date().equals(LocalDate.now())
                && start.isBefore(LocalTime.now())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "This time slot has already passed"
            );
        }

        if (!bookingRepository.findOverlapping(
                arena.getId(),
                req.date(),
                start,
                end
        ).isEmpty()) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Slot is already booked. Please pick another time"
            );
        }

        long minutes = Duration.between(start, end).toMinutes();

        BigDecimal amount = arena.getPricePerHour()
                .multiply(BigDecimal.valueOf(minutes))
                .divide(
                        BigDecimal.valueOf(60),
                        2,
                        RoundingMode.HALF_UP
                );

        Booking booking = new Booking();

        booking.setUser(user);
        booking.setArena(arena);
        booking.setBookingDate(req.date());
        booking.setStartTime(start);
        booking.setEndTime(end);
        booking.setAmount(amount);
        booking.setStatus(BookingStatus.PENDING);

        return toResponse(bookingRepository.save(booking));
    }

    // GET LOGGED-IN USER BOOKINGS
    public List<BookingResponse> myBookings(User user) {

        return bookingRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET ALL BOOKINGS
    public List<BookingResponse> allBookings() {

        return bookingRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // ADMIN CONFIRM BOOKING
    @Transactional
    public BookingResponse confirmBooking(Long id) {

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Booking not found"
                ));

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending bookings can be confirmed"
            );
        }

        booking.setStatus(BookingStatus.CONFIRMED);

        return toResponse(booking);
    }

    // CANCEL BOOKING
    @Transactional
    public BookingResponse cancel(User user, Long id) {

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Booking not found"
                ));

        boolean owner = booking.getUser().getId().equals(user.getId());

        if (!owner && user.getRole() != Role.ADMIN) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "Not your booking"
            );
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Booking already cancelled"
            );
        }

        booking.setStatus(BookingStatus.CANCELLED);

        return toResponse(booking);
    }

    // GENERATE AVAILABLE AND BOOKED SLOTS
    public List<SlotResponse> bookedSlots(Long arenaId, LocalDate date) {

        // Do not provide availability outside the one-month window
        validateBookingDate(date);

        Arena arena = arenaService.get(arenaId);

        LocalTime openTime = arena.getOpenTime();
        LocalTime closeTime = arena.getCloseTime();

        List<SlotResponse> slots = new ArrayList<>();

        // Validate arena timings
        if (openTime == null || closeTime == null
                || !closeTime.isAfter(openTime)) {
            return slots;
        }

        List<Booking> existingBookings =
                bookingRepository.findByArenaIdAndBookingDateAndStatusNot(
                        arenaId,
                        date,
                        BookingStatus.CANCELLED
                );

        // Convert opening and closing times into minutes
        int startMinute = openTime.getHour() * 60
                + openTime.getMinute();

        int closeMinute = closeTime.getHour() * 60
                + closeTime.getMinute();

        // Generate one-hour slots without LocalTime overflow
        for (int minute = startMinute;
             minute + 60 <= closeMinute;
             minute += 60) {

            LocalTime slotStart = LocalTime.of(
                    minute / 60,
                    minute % 60
            );

            int endMinute = minute + 60;

            LocalTime slotEnd = LocalTime.of(
                    endMinute / 60,
                    endMinute % 60
            );

            BookingStatus status = existingBookings.stream()
                    .filter(booking ->
                            booking.getStartTime().isBefore(slotEnd)
                                    && booking.getEndTime().isAfter(slotStart)
                    )
                    .map(Booking::getStatus)
                    .findFirst()
                    .orElse(null);

            slots.add(
                    new SlotResponse(
                            slotStart,
                            slotEnd,
                            status
                    )
            );
        }

        return slots;
    }

    // AUTOMATICALLY RELEASE OLD PENDING BOOKINGS
    @Scheduled(fixedRate = 60_000)
    @Transactional
    public void releaseUnpaidBookings() {

        LocalDateTime cutoff =
                LocalDateTime.now().minusMinutes(holdMinutes);

        bookingRepository
                .findByStatusAndCreatedAtBefore(
                        BookingStatus.PENDING,
                        cutoff
                )
                .forEach(booking ->
                        booking.setStatus(BookingStatus.CANCELLED)
                );
    }

    // CONVERT ENTITY TO RESPONSE DTO
    public BookingResponse toResponse(Booking booking) {

        return new BookingResponse(
                booking.getId(),
                booking.getArena().getId(),
                booking.getArena().getName(),
                booking.getUser().getName(),
                booking.getBookingDate(),
                booking.getStartTime(),
                booking.getEndTime(),
                booking.getAmount(),
                booking.getStatus(),
                booking.getCreatedAt()
        );
    }
}
