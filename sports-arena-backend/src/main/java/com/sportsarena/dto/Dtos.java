
package com.sportsarena.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.sportsarena.entity.BookingStatus;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public final class Dtos {

    private Dtos() {}

    // Authentication DTOs
    public record RegisterRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, message = "Password must be at least 6 characters") String password,
            String phone
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record AuthResponse(
            String token,
            Long id,
            String name,
            String email,
            String role
    ) {}

    // Arena DTOs
    public record ArenaRequest(
            @NotBlank String name,
            @NotBlank String sportType,
            @NotBlank String location,
            String description,
            @NotNull @Positive BigDecimal pricePerHour,
            @NotNull LocalTime openTime,
            @NotNull LocalTime closeTime,
            String imageUrl
    ) {}

    // Booking DTOs
    public record BookingRequest(
            @NotNull Long arenaId,
            @NotNull @FutureOrPresent LocalDate date,
            @NotNull LocalTime startTime,
            @NotNull LocalTime endTime
    ) {}

    public record BookingResponse(
            Long id,
            Long arenaId,
            String arenaName,
            String userName,
            LocalDate date,
            LocalTime startTime,
            LocalTime endTime,
            BigDecimal amount,
            BookingStatus status,
            LocalDateTime createdAt
    ) {}

    public record SlotResponse(
            LocalTime startTime,
            LocalTime endTime,
            BookingStatus status
    ) {}

    // Payment DTOs
    // Amount is in paise (Razorpay's smallest currency unit).
    public record OrderResponse(
            String orderId,
            long amount,
            String currency,
            String keyId,
            Long bookingId
    ) {}

    public record VerifyRequest(
            @NotBlank @JsonProperty("razorpay_order_id") String orderId,
            @NotBlank @JsonProperty("razorpay_payment_id") String paymentId,
            @NotBlank @JsonProperty("razorpay_signature") String signature
    ) {}

    // Review DTOs
    public record ReviewRequest(
            @NotNull @Min(1) @Max(5) Integer rating,
            @Size(max = 1000) String comment
    ) {}

    public record ReviewResponse(
            Long id,
            Long arenaId,
            String arenaName,
            String userName,
            Integer rating,
            String comment,
            LocalDateTime createdAt
    ) {}

    // Admin Dashboard DTO
    public record DashboardResponse(
            long totalUsers,
            long totalArenas,
            long totalBookings,
            long pendingBookings,
            long confirmedBookings,
            long cancelledBookings,
            BigDecimal totalRevenue
    ) {}
}
