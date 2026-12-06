package com.hms.hmsbackend.repository;

import com.hms.hmsbackend.entity.ConsultationFee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ConsultationFeeRepository extends JpaRepository<ConsultationFee, Long> {

    Optional<ConsultationFee> findBySpecializationIgnoreCase(
            String specialization
    );
}
