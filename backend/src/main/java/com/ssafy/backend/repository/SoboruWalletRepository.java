package com.ssafy.backend.repository;

import com.ssafy.backend.domain.SoboruWallets;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import jakarta.persistence.LockModeType;

import java.util.Optional;

@Repository
public interface SoboruWalletRepository extends JpaRepository<SoboruWallets, Integer> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select w from SoboruWallets w where w.userId = :userId")
    Optional<SoboruWallets> findByUserIdForUpdate(@Param("userId") Integer userId);

    boolean existsByUserId(Integer userId);
}
