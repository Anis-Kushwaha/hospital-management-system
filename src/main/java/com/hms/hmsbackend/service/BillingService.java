package com.hms.hmsbackend.service;

import com.hms.hmsbackend.dto.BillResponse;
import com.hms.hmsbackend.dto.PaymentResponse;
import com.hms.hmsbackend.entity.*;
import com.hms.hmsbackend.repository.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class BillingService {

    private final BillRepository billRepository;
    private final AppointmentRepository appointmentRepository;
    private final ConsultationRepository consultationRepository;
    private final ConsultationFeeRepository consultationFeeRepository;
    private final MedicalTestPriceRepository medicalTestPriceRepository;
    private final PaymentRepository paymentRepository;

    public BillingService(
            BillRepository billRepository,
            AppointmentRepository appointmentRepository,
            ConsultationRepository consultationRepository,
            ConsultationFeeRepository consultationFeeRepository,
            MedicalTestPriceRepository medicalTestPriceRepository, PaymentRepository paymentRepository
    ) {
        this.billRepository = billRepository;
        this.appointmentRepository = appointmentRepository;
        this.consultationRepository = consultationRepository;
        this.consultationFeeRepository = consultationFeeRepository;
        this.medicalTestPriceRepository = medicalTestPriceRepository;
        this.paymentRepository = paymentRepository;
    }

    // Create one draft bill for an appointment.
    @Transactional
    public Bill createDraftBill(Appointment appointment) {

        return billRepository.findByAppointmentId(appointment.getId())
                .orElseGet(() -> {
                    Bill bill = new Bill();
                    bill.setAppointment(appointment);
                    bill.setStatus(BillStatus.DRAFT);
                    bill.setTotalAmount(BigDecimal.ZERO);

                    return billRepository.save(bill);
                });
    }

    // Add, update or remove the consultation fee.
    @Transactional
    public void syncConsultationFee(Appointment appointment) {

        Bill bill = createDraftBill(appointment);
        ensureDraft(bill);

        BillItem existingItem = bill.getItems().stream()
                .filter(item ->
                        item.getItemType() == BillItemType.CONSULTATION)
                .findFirst()
                .orElse(null);

        // No assigned doctor means no consultation charge.
        if (appointment.getDoctor() == null) {

            if (existingItem != null) {
                bill.getItems().remove(existingItem);
            }

            recalculateTotal(bill);
            return;
        }

        String specialization =
                appointment.getDoctor().getSpecialization();

        if (specialization == null || specialization.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Doctor specialization is missing"
            );
        }

        ConsultationFee fee = consultationFeeRepository
                .findBySpecializationIgnoreCase(specialization.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Consultation fee not configured for: " + specialization
                ));

        BigDecimal amount = fee.getFee();

        if (existingItem == null) {

            BillItem item = new BillItem();
            item.setBill(bill);
            item.setItemType(BillItemType.CONSULTATION);
            item.setReferenceKey("CONSULTATION_FEE");
            item.setDescription(
                    "Consultation Fee - " + specialization
            );
            item.setQuantity(1);
            item.setUnitPrice(amount);
            item.setLineTotal(amount);

            bill.getItems().add(item);

        } else {

            existingItem.setDescription(
                    "Consultation Fee - " + specialization
            );
            existingItem.setUnitPrice(amount);
            existingItem.setLineTotal(amount);
        }

        recalculateTotal(bill);
    }

    // Synchronize test charges with the doctor's current test selection.
    @Transactional
    public void syncTestCharges(
            Appointment appointment,
            List<String> testNames
    ) {
        Bill bill = createDraftBill(appointment);
        ensureDraft(bill);

        Map<String, String> uniqueTests = new LinkedHashMap<>();

        if (testNames != null) {
            for (String testName : testNames) {
                if (testName == null || testName.isBlank()) {
                    continue;
                }

                String cleanedName = testName.trim();
                String key = cleanedName.toLowerCase(Locale.ROOT);

                uniqueTests.putIfAbsent(key, cleanedName);
            }
        }

        // Index existing test items by their reference key.
        Map<String, BillItem> existingItems = new LinkedHashMap<>();

        for (BillItem item : bill.getItems()) {
            if (item.getItemType() == BillItemType.TEST) {
                existingItems.put(item.getReferenceKey(), item);
            }
        }

        // Remove tests no longer selected by the doctor.
        bill.getItems().removeIf(item ->
                item.getItemType() == BillItemType.TEST
                        && !uniqueTests.containsKey(item.getReferenceKey())
        );

        // Add new tests or update existing test prices.
        for (Map.Entry<String, String> entry : uniqueTests.entrySet()) {

            String key = entry.getKey();
            String testName = entry.getValue();

            MedicalTestPrice testPrice = medicalTestPriceRepository
                    .findByTestNameIgnoreCase(testName)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Price not configured for medical test: " + testName
                    ));

            BigDecimal amount = testPrice.getPrice();

            BillItem item = existingItems.get(key);

            if (item == null) {
                item = new BillItem();
                item.setBill(bill);
                item.setItemType(BillItemType.TEST);
                item.setReferenceKey(key);
                bill.getItems().add(item);
            }

            item.setDescription(testName);
            item.setQuantity(1);
            item.setUnitPrice(amount);
            item.setLineTotal(amount);
        }

        recalculateTotal(bill);
    }

    // Finalize the bill after the appointment is completed.
    @Transactional
    public Bill finalizeBill(Long appointmentId) {

        Appointment appointment = appointmentRepository
                .findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Appointment not found"
                ));

        if (appointment.getStatus() != AppointmentStatus.COMPLETED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Appointment must be completed before bill finalization"
            );
        }

        Bill bill = createDraftBill(appointment);

        // Do not modify a finalized or paid bill.
        if (bill.getStatus() != BillStatus.DRAFT) {
            return bill;
        }

        // Ensure the latest doctor and test charges are included.
        syncConsultationFee(appointment);

        Consultation consultation = consultationRepository
                .findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Consultation not found"
                ));

        List<String> testNames = consultation.getTests()
                .stream()
                .map(ConsultationTest::getTestName)
                .toList();

        syncTestCharges(appointment, testNames);

        // Reload bill after synchronization.
        bill = billRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Bill not found"
                ));

        recalculateTotal(bill);

        bill.setStatus(BillStatus.FINALIZED);
        bill.setFinalizedAt(LocalDateTime.now());

        return billRepository.save(bill);
    }

    private void recalculateTotal(Bill bill) {

        BigDecimal total = bill.getItems()
                .stream()
                .map(BillItem::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        bill.setTotalAmount(total);

        billRepository.save(bill);
    }

    private void ensureDraft(Bill bill) {

        if (bill.getStatus() != BillStatus.DRAFT) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Finalized bills cannot be modified"
            );
        }
    }

    @Transactional(readOnly = true)
    public BillResponse getPatientBill(Long appointmentId, Long patientId) {

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Appointment not found"
                ));

        if (appointment.getPatient() == null
                || !appointment.getPatient().getId().equals(patientId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This bill does not belong to this patient"
            );
        }

        Bill bill = billRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Bill not found"
                ));

        return BillResponse.from(bill);
    }

    @Transactional(readOnly = true)
    public BillResponse getBillByAppointmentId(Long appointmentId) {

        Bill bill = billRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Bill not found for this appointment"
                ));

        return BillResponse.from(bill);
    }

    @Transactional(readOnly = true)
    public List<BillResponse> getAllBills() {

        return billRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(BillResponse::from)
                .toList();
    }

    @Transactional
    public PaymentResponse submitPayment(
            Long appointmentId,
            Long patientId,
            String referenceNumber
    ) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Appointment not found"
                ));

        if (appointment.getPatient() == null
                || !appointment.getPatient().getId().equals(patientId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "This appointment does not belong to this patient"
            );
        }

        Bill bill = billRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Bill not found"
                ));

        if (bill.getStatus() != BillStatus.FINALIZED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Only finalized bills can be paid"
            );
        }

        String cleanedReference = referenceNumber.trim();

        if (paymentRepository.existsByReferenceNumber(cleanedReference)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "This transaction reference has already been submitted"
            );
        }

        boolean paymentAlreadySubmitted =
                paymentRepository.existsByBillIdAndStatusIn(
                        bill.getId(),
                        List.of(PaymentStatus.PENDING, PaymentStatus.VERIFIED)
                );

        if (paymentAlreadySubmitted) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "A payment is already submitted for this bill"
            );
        }

        Payment payment = new Payment();
        payment.setBill(bill);
        payment.setReferenceNumber(cleanedReference);
        payment.setAmount(bill.getTotalAmount());
        payment.setStatus(PaymentStatus.PENDING);
        payment.setSubmittedAt(LocalDateTime.now());

        return PaymentResponse.from(paymentRepository.save(payment));
    }

//    @Transactional(readOnly = true)
//    public PaymentResponse getPatientPaymentStatus(
//            Long appointmentId,
//            Long patientId
//    ) {
//
//        Appointment appointment = appointmentRepository.findById(appointmentId)
//                .orElseThrow(() -> new ResponseStatusException(
//                        HttpStatus.NOT_FOUND,
//                        "Appointment not found"
//                ));
//
//        // Verify that this appointment belongs to the patient.
//        if (appointment.getPatient() == null
//                || !appointment.getPatient().getId().equals(patientId)) {
//            throw new ResponseStatusException(
//                    HttpStatus.FORBIDDEN,
//                    "This payment does not belong to this patient"
//            );
//        }
//
//        Bill bill = billRepository.findByAppointmentId(appointmentId)
//                .orElseThrow(() -> new ResponseStatusException(
//                        HttpStatus.NOT_FOUND,
//                        "Bill not found"
//                ));
//
//        Payment payment = paymentRepository
//                .findFirstByBillIdOrderBySubmittedAtDesc(bill.getId())
//                .orElseThrow(() -> new ResponseStatusException(
//                        HttpStatus.NOT_FOUND,
//                        "No payment has been submitted for this bill"
//                ));
//
//        return PaymentResponse.from(payment);
//    }

    @Transactional(readOnly = true)
    public PaymentResponse getPatientPaymentStatus(
            Long appointmentId,
            Long patientId
    ) {
        System.out.println("========== PAYMENT DEBUG START ==========");
        System.out.println("Appointment ID received: " + appointmentId);
        System.out.println("Patient ID received: " + patientId);

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Appointment not found"
                ));

        Long actualPatientId = appointment.getPatient() == null
                ? null
                : appointment.getPatient().getId();

        System.out.println("Actual patient ID from appointment: " + actualPatientId);

        if (actualPatientId == null || !actualPatientId.equals(patientId)) {
            System.out.println("PAYMENT DEBUG: OWNERSHIP CHECK FAILED");

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This payment does not belong to this patient"
            );
        }

        System.out.println("PAYMENT DEBUG: OWNERSHIP CHECK PASSED");

        Bill bill = billRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Bill not found"
                ));

        System.out.println("PAYMENT DEBUG: Bill found, ID: " + bill.getId());

        Payment payment = paymentRepository
                .findFirstByBillIdOrderBySubmittedAtDesc(bill.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No payment has been submitted for this bill"
                ));

        System.out.println("PAYMENT DEBUG: Payment found, ID: " + payment.getId());
        System.out.println("========== PAYMENT DEBUG END ==========");

        return PaymentResponse.from(payment);
    }
}
