package com.hms.hmsbackend.dto;

import java.time.LocalDateTime;
import java.util.List;

public class AdminPatientHistoryResponse {
    private Long patientId;
    private String name;
    private String email;
    private String phone;
    private boolean enabled;
    private LocalDateTime accessExpiresAt;
    private LocalDateTime createdAt;
    private List<AppointmentHistory> appointments;

    public AdminPatientHistoryResponse(
            Long patientId, String name, String email,
            String phone, boolean enabled,
            LocalDateTime accessExpiresAt,
            LocalDateTime createdAt,
            List<AppointmentHistory> appointments) {

        this.patientId = patientId;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.enabled = enabled;
        this.accessExpiresAt = accessExpiresAt;
        this.createdAt = createdAt;
        this.appointments = appointments;
    }

    public Long getPatientId() { return patientId; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public boolean isEnabled() { return enabled; }
    public LocalDateTime getAccessExpiresAt() { return accessExpiresAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public List<AppointmentHistory> getAppointments() { return appointments; }

    public static class AppointmentHistory {

        private Long appointmentId;
        private String token;
        private String department;
        private String date;
        private String slot;
        private String reason;
        private String status;

        private Long doctorId;
        private String doctorName;
        private String doctorDepartment;
        private String doctorSpecialization;

        public AppointmentHistory(
                Long appointmentId, String token,
                String department, String date,
                String slot, String reason, String status,
                Long doctorId, String doctorName,
                String doctorDepartment, String doctorSpecialization) {

            this.appointmentId = appointmentId;
            this.token = token;
            this.department = department;
            this.date = date;
            this.slot = slot;
            this.reason = reason;
            this.status = status;
            this.doctorId = doctorId;
            this.doctorName = doctorName;
            this.doctorDepartment = doctorDepartment;
            this.doctorSpecialization = doctorSpecialization;
        }

        public Long getAppointmentId() { return appointmentId; }
        public String getToken() { return token; }
        public String getDepartment() { return department; }
        public String getDate() { return date; }
        public String getSlot() { return slot; }
        public String getReason() { return reason; }
        public String getStatus() { return status; }
        public Long getDoctorId() { return doctorId; }
        public String getDoctorName() { return doctorName; }
        public String getDoctorDepartment() { return doctorDepartment; }
        public String getDoctorSpecialization() { return doctorSpecialization; }
    }
}
