package com.ssafy.backend.repository;

import com.ssafy.backend.domain.PackComposition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PackCompositionRepository extends JpaRepository<PackComposition,Integer> {
    boolean existsByCard_Id(Integer cardId);
}
