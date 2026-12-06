
package com.hms.hmsbackend.service;

import com.hms.hmsbackend.entity.Appointment;
import com.hms.hmsbackend.entity.Patient;
import com.hms.hmsbackend.repository.PatientRepository;
import org.springframework.stereotype.Service;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    public Patient createPatientForAppointment(Appointment appointment) {

        String name = appointment.getName().trim();
        String email = appointment.getEmail().trim().toLowerCase();
        String phone = appointment.getPhone().replaceAll("\\D", "");

        if (name.isBlank() || email.isBlank() || phone.length() < 4) {
            throw new RuntimeException(
                    "Valid patient name, email and phone are required"
            );
        }

        String firstName = name.split("\\s+")[0];

        String localPhone = phone.length() > 10
                ? phone.substring(phone.length() - 10)
                : phone;

        String password = firstName + localPhone.substring(0, 4);

        Patient patient = new Patient();
        patient.setName(name);
        patient.setEmail(email);
        patient.setPhone(phone);

        // Plain text for current prototype testing, as requested.
        patient.setPassword(password);

        patient.setEnabled(true);
        patient.setMustChangePassword(false);

        return patientRepository.save(patient);
    }

    public String generateLoginPassword(Patient patient) {

        String phone = patient.getPhone();

        String localPhone = phone.length() > 10
                ? phone.substring(phone.length() - 10)
                : phone;

        String firstName = patient.getName().trim().split("\\s+")[0];

        return firstName + localPhone.substring(0, 4);
    }
}
