package com.hms.hmsbackend.configuration;

import com.hms.hmsbackend.entity.ConsultationFee;
import com.hms.hmsbackend.entity.MedicalTestPrice;
import com.hms.hmsbackend.repository.ConsultationFeeRepository;
import com.hms.hmsbackend.repository.MedicalTestPriceRepository;
import org.springframework.stereotype.Component;
import org.springframework.boot.CommandLineRunner;

import java.math.BigDecimal;

@Component
public class BillingPriceSeeder implements CommandLineRunner {

    private final ConsultationFeeRepository consultationFeeRepository;
    private final MedicalTestPriceRepository medicalTestPriceRepository;

    public BillingPriceSeeder(
            ConsultationFeeRepository consultationFeeRepository,
            MedicalTestPriceRepository medicalTestPriceRepository
    ) {
        this.consultationFeeRepository = consultationFeeRepository;
        this.medicalTestPriceRepository = medicalTestPriceRepository;
    }

    @Override
    public void run(String... args) {

        // Consultation fees
        addConsultationFee("General Physician", "3");
        addConsultationFee("Cardiologist", "7");
        addConsultationFee("Dermatologist", "5");
        addConsultationFee("Orthopedic", "6");
        addConsultationFee("Neurologist", "8");
        addConsultationFee("Pediatrician", "5");

        // Medical test prices
        addTestPrice("Blood Test", "3");
        addTestPrice("X-Ray", "5");
        addTestPrice("MRI", "3");
        addTestPrice("CT Scan", "2");
        addTestPrice("ECG", "4");
        addTestPrice("Ultrasound", "8");
    }

    private void addConsultationFee(String specialization, String amount) {

        if (consultationFeeRepository
                .findBySpecializationIgnoreCase(specialization)
                .isEmpty()) {

            ConsultationFee fee = new ConsultationFee();
            fee.setSpecialization(specialization);
            fee.setFee(new BigDecimal(amount));

            consultationFeeRepository.save(fee);
        }
    }

    private void addTestPrice(String testName, String amount) {

        if (medicalTestPriceRepository
                .findByTestNameIgnoreCase(testName)
                .isEmpty()) {

            MedicalTestPrice testPrice = new MedicalTestPrice();
            testPrice.setTestName(testName);
            testPrice.setPrice(new BigDecimal(amount));

            medicalTestPriceRepository.save(testPrice);
        }
    }
}
