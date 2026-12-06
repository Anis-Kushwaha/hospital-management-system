package com.hms.hmsbackend.dto;

import com.hms.hmsbackend.entity.Payment;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(
        Long paymentId,
        Long billId,
        String referenceNumber,
        BigDecimal amount,
        String status,
        LocalDateTime submittedAt
) {
    public static PaymentResponse from(Payment payment) {
        return new PaymentResponse(
                payment.getId(),
                payment.getBill().getId(),
                payment.getReferenceNumber(),
                payment.getAmount(),
                payment.getStatus().name(),
                payment.getSubmittedAt()
        );
    }
}
