package com.hms.hmsbackend.service;

import com.hms.hmsbackend.dto.AdminPatientHistoryResponse;
import com.hms.hmsbackend.entity.Appointment;
import com.hms.hmsbackend.entity.Doctor;
import com.hms.hmsbackend.entity.Patient;
import com.hms.hmsbackend.repository.AppointmentRepository;
import com.hms.hmsbackend.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

import static org.springframework.http.HttpStatus.BAD_REQUEST;

@Service
public class AdminPatientHistoryService {
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;

    public AdminPatientHistoryService(
            PatientRepository patientRepository,
            AppointmentRepository appointmentRepository) {

        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminPatientHistoryResponse> searchByEmail(String email) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    BAD_REQUEST, "Email is required");
        }

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        List<Patient> patients =
                patientRepository.findAllByEmailIgnoreCase(normalizedEmail);

        return patients.stream().map(patient -> {

            List<Appointment> appointments =
                    appointmentRepository
                            .findByPatient_IdOrderByIdDesc(patient.getId());

            List<AdminPatientHistoryResponse.AppointmentHistory> history =
                    appointments.stream().map(appointment -> {

                        Doctor doctor = appointment.getDoctor();

                        return new AdminPatientHistoryResponse.AppointmentHistory(
                                appointment.getId(),
                                appointment.getToken(),
                                appointment.getDepartment(),
                                appointment.getDate(),
                                appointment.getSlot(),
                                appointment.getReason(),
                                appointment.getStatus() == null
                                        ? null
                                        : appointment.getStatus().name(),

                                doctor == null ? null : doctor.getId(),
                                doctor == null ? null : doctor.getName(),
                                doctor == null ? null : doctor.getDepartment(),
                                doctor == null ? null : doctor.getSpecialization()
                        );

                    }).toList();

            return new AdminPatientHistoryResponse(
                    patient.getId(),
                    patient.getName(),
                    patient.getEmail(),
                    patient.getPhone(),
                    patient.isEnabled(),
                    patient.getAccessExpiresAt(),
                    patient.getCreatedAt(),
                    history
            );

        }).toList();
    }
}
