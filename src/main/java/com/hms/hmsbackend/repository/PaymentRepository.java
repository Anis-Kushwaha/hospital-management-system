package com.hms.hmsbackend.repository;

import com.hms.hmsbackend.entity.Payment;
import com.hms.hmsbackend.entity.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    boolean existsByReferenceNumber(String referenceNumber);

    List<Payment> findByStatusOrderBySubmittedAtAsc(
            com.hms.hmsbackend.entity.PaymentStatus status
    );

    boolean existsByBillIdAndStatusIn(
            Long billId,
            List<PaymentStatus> statuses
    );

    Optional<Payment> findFirstByBillIdOrderBySubmittedAtDesc(Long billId);
}
