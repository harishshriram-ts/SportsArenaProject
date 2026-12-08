package com.sportsarena.controller;

import com.sportsarena.dto.Dtos.BookingResponse;
import com.sportsarena.dto.Dtos.OrderResponse;
import com.sportsarena.dto.Dtos.VerifyRequest;
import com.sportsarena.entity.User;
import com.sportsarena.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) { this.paymentService = paymentService; }

    @PostMapping("/create-order/{bookingId}")
    public OrderResponse createOrder(@AuthenticationPrincipal User user, @PathVariable Long bookingId) {
        return paymentService.createOrder(user, bookingId);
    }

    @PostMapping("/verify")
    public BookingResponse verify(@AuthenticationPrincipal User user, @Valid @RequestBody VerifyRequest req) {
        return paymentService.verify(user, req);
    }
}
