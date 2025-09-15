package com.ssafy.backend.repository;

import com.ssafy.backend.domain.PackReveal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PackRevealRepository extends JpaRepository<PackReveal, Long> {
    Optional<PackReveal> findAllByPackOrder_Id(Long packOrderId);
}
