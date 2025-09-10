package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Pack;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PackRepository extends JpaRepository<Pack,Integer> {
}
