
package com.hms.hmsbackend.controller;

import com.hms.hmsbackend.entity.Doctor;
import com.hms.hmsbackend.service.DoctorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/doctors")
@CrossOrigin(
        originPatterns = {
                "http://localhost:5173",
                "https://*.vercel.app"
        }
)
public class AdminDoctorController {

    private final DoctorService doctorService;

    public AdminDoctorController(DoctorService doctorService) {
        this.doctorService = doctorService;
    }

    @PostMapping
    public ResponseEntity<?> addDoctor(@Valid @RequestBody Doctor doctor) {
        try {
            Doctor savedDoctor = doctorService.addDoctor(doctor);
            return ResponseEntity.ok(savedDoctor);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<Doctor>> getAllDoctors() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }

    @PutMapping("/{doctorId}/availability-request")
    public ResponseEntity<?> reviewAvailabilityRequest(
            @PathVariable Long doctorId,
            @RequestParam boolean approve) {
        try {
            Doctor updatedDoctor =
                    doctorService.reviewAvailabilityRequest(doctorId, approve);

            return ResponseEntity.ok(updatedDoctor);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
