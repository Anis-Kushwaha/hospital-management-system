package com.hms.hmsbackend.dto;

import com.hms.hmsbackend.entity.Payment;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AdminPaymentResponse(
        Long paymentId,
        Long billId,
        String appointmentToken,
        String patientName,
        String patientEmail,
        String patientPhone,
        String referenceNumber,
        BigDecimal amount,
        String status,
        LocalDateTime submittedAt
) {
    public static AdminPaymentResponse from(Payment payment) {
        var appointment = payment.getBill().getAppointment();
        var patient = appointment.getPatient();

        return new AdminPaymentResponse(
                payment.getId(),
                payment.getBill().getId(),
                appointment.getToken(),
                patient != null ? patient.getName() : null,
                patient != null ? patient.getEmail() : null,
                patient != null ? patient.getPhone() : null,
                payment.getReferenceNumber(),
                payment.getAmount(),
                payment.getStatus().name(),
                payment.getSubmittedAt()
        );
    }
}
