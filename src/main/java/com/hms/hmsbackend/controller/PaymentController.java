package com.hms.hmsbackend.controller;

import com.hms.hmsbackend.dto.PaymentRequest;
import com.hms.hmsbackend.dto.PaymentResponse;
import com.hms.hmsbackend.service.BillingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/patient/payments")
@CrossOrigin(
        originPatterns = {
                "http://localhost:5173",
                "https://*.vercel.app"
        }
)
public class PaymentController {

    private final BillingService billingService;

    public PaymentController(BillingService billingService) {
        this.billingService = billingService;
    }

    @PostMapping("/{appointmentId}")
    public ResponseEntity<PaymentResponse> submitPayment(
            @PathVariable Long appointmentId,
            @RequestParam Long patientId,
            @Valid @RequestBody PaymentRequest request
    ) {
        return ResponseEntity.ok(
                billingService.submitPayment(
                        appointmentId,
                        patientId,
                        request.referenceNumber()
                )
        );
    }

    @GetMapping("/{appointmentId}")
    public ResponseEntity<PaymentResponse> getPaymentStatus(
            @PathVariable Long appointmentId,
            @RequestParam Long patientId
    ) {
        return ResponseEntity.ok(
                billingService.getPatientPaymentStatus(
                        appointmentId,
                        patientId
                )
        );
    }
}
