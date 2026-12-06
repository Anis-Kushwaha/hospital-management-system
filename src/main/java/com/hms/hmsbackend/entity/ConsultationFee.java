package com.hms.hmsbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "consultation_fees")
@Getter
@Setter
@NoArgsConstructor
public class ConsultationFee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String specialization;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal fee;
}
