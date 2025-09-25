package com.ssafy.backend.domain;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(
  name = "soboruwallets",
  uniqueConstraints = @UniqueConstraint(name = "uk_soboruwallets_user", columnNames = "user_id")
)
public class SoboruWallets {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, precision = 38, scale = 18)
    private BigDecimal balance;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    @Column(name = "last_checkin_date")
    private LocalDate lastCheckinDate;
}
