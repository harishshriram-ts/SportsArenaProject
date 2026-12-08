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
import java.util.HexFormat;
import java.util.Map;

@Service
public class PaymentService {

    private static final String ORDERS_URL = "https://api.razorpay.com/v1/orders";

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final BookingService bookingService;
    private final RestTemplate restTemplate = new RestTemplate();
    private final String keyId;
    private final String keySecret;

    public PaymentService(PaymentRepository paymentRepository, BookingRepository bookingRepository,
                          BookingService bookingService,
                          @Value("${razorpay.key-id}") String keyId,
                          @Value("${razorpay.key-secret}") String keySecret) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.bookingService = bookingService;
        this.keyId = keyId;
        this.keySecret = keySecret;
    }

    /** STEP 1: create a Razorpay order for a pending booking. */
    @Transactional
    public OrderResponse createOrder(User user, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));
        if (!booking.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not your booking");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Booking is not waiting for payment");
        }

        long paise = booking.getAmount().multiply(BigDecimal.valueOf(100))
                .setScale(0, RoundingMode.HALF_UP).longValue();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBasicAuth(keyId, keySecret);
        Map<String, Object> body = Map.of(
                "amount", paise,
                "currency", "INR",
                "receipt", "booking_" + booking.getId());

        String orderId;
        try {
            ResponseEntity<Map> resp = restTemplate.postForEntity(
                    ORDERS_URL, new HttpEntity<>(body, headers), Map.class);
            if (resp.getBody() == null || resp.getBody().get("id") == null) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Payment gateway returned no order id");
            }
            orderId = String.valueOf(resp.getBody().get("id"));
        } catch (RestClientException e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY,
                    "Could not create payment order. Check your Razorpay keys. " + e.getMessage());
        }

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setRazorpayOrderId(orderId);
        payment.setAmount(booking.getAmount());
        payment.setStatus(PaymentStatus.CREATED);
        paymentRepository.save(payment);

        return new OrderResponse(orderId, paise, "INR", keyId, booking.getId());
    }

    /** STEP 2: after checkout, verify the signature and confirm the booking. */
    @Transactional(noRollbackFor = ApiException.class)
    public BookingResponse verify(User user, VerifyRequest req) {
        Payment payment = paymentRepository.findByRazorpayOrderId(req.orderId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Payment order not found"));
        Booking booking = payment.getBooking();
        if (!booking.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not your payment");
        }
        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            return bookingService.toResponse(booking);   // already verified
        }

        String expected = hmacSha256Hex(req.orderId() + "|" + req.paymentId(), keySecret);
        boolean valid = MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                req.signature().getBytes(StandardCharsets.UTF_8));

        if (!valid) {
            payment.setStatus(PaymentStatus.FAILED);
            throw new ApiException(HttpStatus.BAD_REQUEST, "Payment verification failed");
        }

        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setRazorpayPaymentId(req.paymentId());

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            // User paid after the hold expired. Money is received, so admin must refund.
            throw new ApiException(HttpStatus.CONFLICT,
                    "Payment received but the booking had expired. Please contact admin for a refund");
        }
        booking.setStatus(BookingStatus.CONFIRMED);
        return bookingService.toResponse(booking);
    }

    private String hmacSha256Hex(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("Could not compute signature", e);
        }
    }
}
