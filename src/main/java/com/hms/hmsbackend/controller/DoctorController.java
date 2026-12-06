
package com.hms.hmsbackend.controller;

import com.hms.hmsbackend.entity.Appointment;
import com.hms.hmsbackend.entity.AppointmentStatus;
import com.hms.hmsbackend.entity.Doctor;
import com.hms.hmsbackend.service.AppointmentService;
import com.hms.hmsbackend.service.DoctorService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctors")
@CrossOrigin(
        originPatterns = {
                "http://localhost:5173",
                "https://*.vercel.app"
        }
)
public class DoctorController {

    private final AppointmentService appointmentService;
    private final DoctorService doctorService;

    public DoctorController(
            AppointmentService appointmentService,
            DoctorService doctorService
    ) {
        this.appointmentService = appointmentService;
        this.doctorService = doctorService;
    }

    @GetMapping("/{doctorId}/appointments")
    public ResponseEntity<List<Appointment>> getDoctorAppointments(
            @PathVariable Long doctorId
    ) {
        return ResponseEntity.ok(
                appointmentService.getAppointmentsByDoctorId(doctorId)
        );
    }

    @PutMapping("/{doctorId}/appointments/{appointmentId}/status")
    public ResponseEntity<?> updateAppointmentStatus(
            @PathVariable Long doctorId,
            @PathVariable Long appointmentId,
            @RequestParam("status") AppointmentStatus appointmentStatus
    ) {
        try {
            Appointment appointment =
                    appointmentService.updateDoctorAppointmentStatus(
                            doctorId, appointmentId, appointmentStatus
                    );

            return ResponseEntity.ok(appointment);

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{doctorId}/availability")
    public ResponseEntity<?> getAvailability(
            @PathVariable Long doctorId
    ) {
        try {
            return ResponseEntity.ok(
                    doctorService.getDoctorById(doctorId)
            );
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{doctorId}/availability/offline")
    public ResponseEntity<?> requestOffline(
            @PathVariable Long doctorId
    ) {
        try {
            Doctor doctor = doctorService.requestOffline(doctorId);
            return ResponseEntity.ok(doctor);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{doctorId}/availability/online")
    public ResponseEntity<?> requestOnline(@PathVariable Long doctorId) {
        try {
            return ResponseEntity.ok(doctorService.requestOnline(doctorId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
