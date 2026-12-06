package com.hms.hmsbackend.dto;

import jakarta.validation.constraints.NotBlank;

public class RescheduleAppointmentRequest {


    @NotBlank(message = "New appointment date is required")
    private String date;

    @NotBlank(message = "New appointment slot is required")
    private String slot;

    public String getDate() {
        return date;
    }

    public void setDate(String date) {
        this.date = date;
    }

    public String getSlot() {
        return slot;
    }

    public void setSlot(String slot) {
        this.slot = slot;
    }
}
