package com.hms.hmsbackend.controller;

import com.hms.hmsbackend.dto.BillResponse;
import com.hms.hmsbackend.service.BillingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patient/bills")
@CrossOrigin(origins = "http://localhost:5173")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    @GetMapping("/{appointmentId}")
    public ResponseEntity<BillResponse> getPatientBill(
            @PathVariable Long appointmentId,
            @RequestParam Long patientId
    ) {
        return ResponseEntity.ok(
                billingService.getPatientBill(appointmentId, patientId)
        );
    }

    @GetMapping("/admin")
    public ResponseEntity<List<BillResponse>> getAllBills() {
        return ResponseEntity.ok(
                billingService.getAllBills()
        );
    }
}
