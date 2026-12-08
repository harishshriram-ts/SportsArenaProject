package com.sportsarena.repository;

import com.sportsarena.entity.Booking;
import com.sportsarena.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Booking> findAllByOrderByCreatedAtDesc();

    List<Booking> findByArenaIdAndBookingDateAndStatusNot(Long arenaId, LocalDate date, BookingStatus status);

    List<Booking> findByStatusAndCreatedAtBefore(BookingStatus status, LocalDateTime time);

    long countByStatus(BookingStatus status);

    // Two time ranges overlap when: existingStart < newEnd AND existingEnd > newStart
    @Query("select b from Booking b where b.arena.id = :arenaId and b.bookingDate = :date " +
           "and b.status <> com.sportsarena.entity.BookingStatus.CANCELLED " +
           "and b.startTime < :endTime and b.endTime > :startTime")
    List<Booking> findOverlapping(@Param("arenaId") Long arenaId,
                                  @Param("date") LocalDate date,
                                  @Param("startTime") LocalTime startTime,
                                  @Param("endTime") LocalTime endTime);

    @Query("select coalesce(sum(b.amount), 0) from Booking b " +
           "where b.status = com.sportsarena.entity.BookingStatus.CONFIRMED")
    BigDecimal totalRevenue();
}
