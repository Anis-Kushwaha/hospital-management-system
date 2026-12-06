package com.hms.hmsbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "medical_test_prices")
@Getter
@Setter
@NoArgsConstructor
public class MedicalTestPrice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String testName;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
}
