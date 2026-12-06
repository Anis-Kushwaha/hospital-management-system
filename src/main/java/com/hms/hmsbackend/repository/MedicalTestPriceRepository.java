package com.hms.hmsbackend.repository;

import com.hms.hmsbackend.entity.MedicalTestPrice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MedicalTestPriceRepository extends JpaRepository<MedicalTestPrice, Long> {

    Optional<MedicalTestPrice> findByTestNameIgnoreCase(String testName);
}
