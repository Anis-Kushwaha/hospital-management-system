package com.hms.hmsbackend.service;

import com.hms.hmsbackend.entity.Appointment;
import com.hms.hmsbackend.entity.AppointmentStatus;
import com.hms.hmsbackend.entity.Doctor;
import com.hms.hmsbackend.repository.DoctorRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DoctorService {
    private final DoctorRepository doctorRepository;
    private final PasswordEncoder passwordEncoder;

    public DoctorService(DoctorRepository doctorRepository, PasswordEncoder passwordEncoder) {
        this.doctorRepository = doctorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Doctor addDoctor(Doctor doctor) {
        if (doctorRepository.existsByEmail(doctor.getEmail())) {
            throw new RuntimeException("Doctor already exists");
        }

        String HashedPassword = passwordEncoder.encode(doctor.getPassword());
        doctor.setPassword(HashedPassword);
        return doctorRepository.save(doctor);
    }

    public List<Doctor> getAllDoctors() {
        return doctorRepository.findAll();
    }


    public Doctor getDoctorById(Long doctorId) {
        return doctorRepository.findById(doctorId)
                .orElseThrow(() ->
                        new RuntimeException("Doctor not found"));
    }



    public Doctor reviewOfflineRequest(Long doctorId, boolean approve) {

        Doctor doctor = getDoctorById(doctorId);

        if (!"PENDING_OFFLINE".equals(doctor.getAvailabilityRequest())) {
            throw new RuntimeException("No pending offline request found");
        }

        if (approve) {
            doctor.setActive(false);
            doctor.setAvailabilityRequest("OFFLINE");
        } else {
            doctor.setAvailabilityRequest("REJECTED");
        }

        return doctorRepository.save(doctor);
    }


    public Doctor requestOffline(Long doctorId) {
        Doctor doctor = getDoctorById(doctorId);

        if (!doctor.isActive()) {
            throw new RuntimeException("Your account is already inactive");
        }

        String request = doctor.getAvailabilityRequest();

        if (request != null && request.startsWith("PENDING")) {
            throw new RuntimeException("You already have a pending request");
        }

        doctor.setAvailabilityRequest("PENDING_OFFLINE");
        return doctorRepository.save(doctor);
    }

    public Doctor requestOnline(Long doctorId) {
        Doctor doctor = getDoctorById(doctorId);

        if (doctor.isActive()) {
            throw new RuntimeException("Your account is already active");
        }

        String request = doctor.getAvailabilityRequest();

        if (request != null && request.startsWith("PENDING")) {
            throw new RuntimeException("You already have a pending request");
        }

        doctor.setAvailabilityRequest("PENDING_ONLINE");
        return doctorRepository.save(doctor);
    }

    public Doctor reviewAvailabilityRequest(Long doctorId, boolean approve) {
        Doctor doctor = getDoctorById(doctorId);

        String request = doctor.getAvailabilityRequest();

        if (request == null || !request.startsWith("PENDING")) {
            throw new RuntimeException("No pending availability request found");
        }

        boolean goingOnline = "PENDING_ONLINE".equals(request);

        if (approve) {
            doctor.setActive(goingOnline);
            doctor.setAvailabilityRequest(goingOnline ? "NONE" : "OFFLINE");
        } else {
            doctor.setAvailabilityRequest(goingOnline ? "OFFLINE" : "NONE");
        }

        return doctorRepository.save(doctor);
    }



}
