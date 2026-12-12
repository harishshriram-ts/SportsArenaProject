
package com.sportsarena.repository;

import com.sportsarena.entity.Payment;
import com.sportsarena.entity.PaymentStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);

    Optional<Payment> findFirstByBooking_IdAndStatusOrderByCreatedAtDesc(
            Long bookingId,
            PaymentStatus status
    );
}
