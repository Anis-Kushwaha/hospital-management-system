package com.hms.hmsbackend.service;

import com.hms.hmsbackend.dto.AdminPaymentResponse;
import com.hms.hmsbackend.dto.PaymentResponse;
import com.hms.hmsbackend.dto.PaymentReviewRequest;
import com.hms.hmsbackend.entity.*;
import com.hms.hmsbackend.repository.PaymentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminPaymentResponse> getPendingPayments() {
        return paymentRepository
                .findByStatusOrderBySubmittedAtAsc(PaymentStatus.PENDING)
                .stream()
                .map(AdminPaymentResponse::from)
                .toList();
    }

    @Transactional
    public PaymentResponse verifyPayment(
            Long paymentId,
            PaymentReviewRequest request
    ) {
        Payment payment = getPendingPayment(paymentId);

        Bill bill = payment.getBill();

        if (bill.getStatus() != BillStatus.FINALIZED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only finalized bills can be marked as paid"
            );
        }

        if (payment.getAmount() == null
                || payment.getAmount().compareTo(bill.getTotalAmount()) != 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Payment amount does not match the bill"
            );
        }

        Patient patient = bill.getAppointment().getPatient();

        if (patient == null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No patient is linked to this appointment"
            );
        }

        LocalDateTime verifiedAt = LocalDateTime.now();

        payment.setStatus(PaymentStatus.VERIFIED);
        payment.setVerifiedAt(verifiedAt);
        payment.setAdminRemarks(cleanRemarks(request));

        bill.setStatus(BillStatus.PAID);

        // Patient access begins only after admin verification.
        patient.setAccessExpiresAt(verifiedAt.plusHours(24));

        return PaymentResponse.from(paymentRepository.save(payment));
    }

    @Transactional
    public PaymentResponse rejectPayment(
            Long paymentId,
            PaymentReviewRequest request
    ) {
        Payment payment = getPendingPayment(paymentId);

        payment.setStatus(PaymentStatus.REJECTED);
        payment.setAdminRemarks(cleanRemarks(request));

        return PaymentResponse.from(paymentRepository.save(payment));
    }

    private Payment getPendingPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment not found"
                ));

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This payment has already been reviewed"
            );
        }

        return payment;
    }

    private String cleanRemarks(PaymentReviewRequest request) {
        if (request == null || request.remarks() == null
                || request.remarks().isBlank()) {
            return null;
        }

        return request.remarks().trim();
    }
}
