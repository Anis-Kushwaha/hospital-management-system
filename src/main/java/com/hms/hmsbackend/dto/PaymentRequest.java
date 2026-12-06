package com.hms.hmsbackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PaymentRequest(

        @NotBlank(message = "UPI transaction reference is required")
        @Size(min = 6, max = 50, message = "Invalid transaction reference length")
        String referenceNumber

) {}
