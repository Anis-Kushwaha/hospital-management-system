package com.hms.hmsbackend.controller;

import com.hms.hmsbackend.dto.AdminPaymentResponse;
import com.hms.hmsbackend.dto.PaymentResponse;
import com.hms.hmsbackend.dto.PaymentReviewRequest;
import com.hms.hmsbackend.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/payments")
@CrossOrigin(
        originPatterns = {
                "http://localhost:5173",
                "https://*.vercel.app"
        }
)
public class AdminPaymentController {

    private final PaymentService paymentService;

    public AdminPaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/pending")
    public ResponseEntity<List<AdminPaymentResponse>> getPendingPayments() {
        return ResponseEntity.ok(paymentService.getPendingPayments());
    }

    @PutMapping("/{paymentId}/verify")
    public ResponseEntity<PaymentResponse> verifyPayment(
            @PathVariable Long paymentId,
            @Valid @RequestBody PaymentReviewRequest request
    ) {
        return ResponseEntity.ok(
                paymentService.verifyPayment(paymentId, request)
        );
    }

    @PutMapping("/{paymentId}/reject")
    public ResponseEntity<PaymentResponse> rejectPayment(
            @PathVariable Long paymentId,
            @Valid @RequestBody PaymentReviewRequest request
    ) {
        return ResponseEntity.ok(
                paymentService.rejectPayment(paymentId, request)
        );
    }
}
