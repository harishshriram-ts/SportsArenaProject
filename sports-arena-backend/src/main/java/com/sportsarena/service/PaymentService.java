
package com.sportsarena.service;

import com.sportsarena.dto.Dtos.BookingResponse;
import com.sportsarena.dto.Dtos.OrderResponse;
import com.sportsarena.dto.Dtos.VerifyRequest;
import com.sportsarena.entity.*;
import com.sportsarena.exception.ApiException;
import com.sportsarena.repository.BookingRepository;
import com.sportsarena.repository.PaymentRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;

@Service
public class PaymentService {

    private static final String ORDERS_URL =
            "https://api.razorpay.com/v1/orders";

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final BookingService bookingService;

    private final RestTemplate restTemplate = new RestTemplate();

    private final String keyId;
    private final String keySecret;
    private final long holdMinutes;

    public PaymentService(
            PaymentRepository paymentRepository,
            BookingRepository bookingRepository,
            BookingService bookingService,
            @Value("${razorpay.key-id}") String keyId,
            @Value("${razorpay.key-secret}") String keySecret,
            @Value("${app.booking.hold-minutes}") long holdMinutes
    ) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.bookingService = bookingService;
        this.keyId = keyId;
        this.keySecret = keySecret;
        this.holdMinutes = holdMinutes;
    }

    // STEP 1: CREATE OR REUSE RAZORPAY ORDER
    @Transactional(noRollbackFor = ApiException.class)
    public OrderResponse createOrder(User user, Long bookingId) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Booking not found"
                ));

        // Check booking ownership
        if (!booking.getUser().getId().equals(user.getId())) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "Not your booking"
            );
        }

        // Only pending bookings can receive payment
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Booking is not waiting for payment"
            );
        }

        // Check booking hold expiry
        LocalDateTime cutoff =
                LocalDateTime.now().minusMinutes(holdMinutes);

        if (booking.getCreatedAt().isBefore(cutoff)) {

            booking.setStatus(BookingStatus.CANCELLED);
            bookingRepository.save(booking);

            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Booking hold expired. Please create a new booking."
            );
        }

        long paise = booking.getAmount()
                .multiply(BigDecimal.valueOf(100))
                .setScale(0, RoundingMode.HALF_UP)
                .longValue();

        // Reuse an existing CREATED order only when its amount matches
        Optional<Payment> existingPayment =
                paymentRepository
                        .findFirstByBooking_IdAndStatusOrderByCreatedAtDesc(
                                booking.getId(),
                                PaymentStatus.CREATED
                        );

        if (existingPayment.isPresent()) {

            Payment payment = existingPayment.get();

            if (payment.getAmount().compareTo(booking.getAmount()) == 0) {

                return new OrderResponse(
                        payment.getRazorpayOrderId(),
                        paise,
                        "INR",
                        keyId,
                        booking.getId()
                );
            }
        }

        // Create a new Razorpay order
        HttpHeaders headers = new HttpHeaders();

        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBasicAuth(keyId, keySecret);

        Map<String, Object> body = Map.of(
                "amount", paise,
                "currency", "INR",
                "receipt", "booking_" + booking.getId()
        );

        String orderId;

        try {

            ResponseEntity<Map> response =
                    restTemplate.postForEntity(
                            ORDERS_URL,
                            new HttpEntity<>(body, headers),
                            Map.class
                    );

            if (response.getBody() == null
                    || response.getBody().get("id") == null) {

                throw new ApiException(
                        HttpStatus.BAD_GATEWAY,
                        "Payment gateway returned no order ID"
                );
            }

            orderId = String.valueOf(
                    response.getBody().get("id")
            );

        } catch (RestClientException e) {

            throw new ApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Could not create payment order. Check Razorpay configuration."
            );
        }

        Payment payment = new Payment();

        payment.setBooking(booking);
        payment.setRazorpayOrderId(orderId);
        payment.setAmount(booking.getAmount());
        payment.setStatus(PaymentStatus.CREATED);

        paymentRepository.save(payment);

        return new OrderResponse(
                orderId,
                paise,
                "INR",
                keyId,
                booking.getId()
        );
    }

    // STEP 2: VERIFY PAYMENT AND CONFIRM BOOKING
    @Transactional(noRollbackFor = ApiException.class)
    public BookingResponse verify(User user, VerifyRequest req) {

        Payment payment = paymentRepository
                .findByRazorpayOrderId(req.orderId())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "Payment order not found"
                ));

        Booking booking = payment.getBooking();

        // Check booking ownership
        if (!booking.getUser().getId().equals(user.getId())) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "Not your payment"
            );
        }

        // Avoid processing the same successful payment twice
        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            return bookingService.toResponse(booking);
        }

        // Verify Razorpay signature
        String expectedSignature = hmacSha256Hex(
                req.orderId() + "|" + req.paymentId(),
                keySecret
        );

        boolean valid = MessageDigest.isEqual(
                expectedSignature.getBytes(StandardCharsets.UTF_8),
                req.signature().getBytes(StandardCharsets.UTF_8)
        );

        if (!valid) {

            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);

            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Payment verification failed"
            );
        }

        // Save successful payment details
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setRazorpayPaymentId(req.paymentId());

        paymentRepository.save(payment);

        // Check booking status
        if (booking.getStatus() != BookingStatus.PENDING) {

            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Payment was received, but this booking is no longer pending. Please contact admin for assistance."
            );
        }

        // Check hold expiry again before confirmation
        LocalDateTime cutoff =
                LocalDateTime.now().minusMinutes(holdMinutes);

        if (booking.getCreatedAt().isBefore(cutoff)) {

            booking.setStatus(BookingStatus.CANCELLED);
            bookingRepository.save(booking);

            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Payment was received after the booking expired. Please contact admin for a refund."
            );
        }

        // Payment verified and booking still active
        booking.setStatus(BookingStatus.CONFIRMED);

        bookingRepository.save(booking);

        return bookingService.toResponse(booking);
    }

    // GENERATE RAZORPAY HMAC SHA256 SIGNATURE
    private String hmacSha256Hex(String data, String secret) {

        try {

            Mac mac = Mac.getInstance("HmacSHA256");

            mac.init(
                    new SecretKeySpec(
                            secret.getBytes(StandardCharsets.UTF_8),
                            "HmacSHA256"
                    )
            );

            return HexFormat.of().formatHex(
                    mac.doFinal(data.getBytes(StandardCharsets.UTF_8))
            );

        } catch (Exception e) {

            throw new IllegalStateException(
                    "Could not compute payment signature",
                    e
            );
        }
    }
}
