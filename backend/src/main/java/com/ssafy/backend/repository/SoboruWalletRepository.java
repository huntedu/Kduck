package com.ssafy.backend.repository;

import com.ssafy.backend.domain.SoboruWallets;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import jakarta.persistence.LockModeType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface SoboruWalletRepository extends JpaRepository<SoboruWallets, Integer> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select w from SoboruWallets w where w.userId = :userId")
    Optional<SoboruWallets> findByUserIdForUpdate(@Param("userId") Integer userId);

    boolean existsByUserId(Integer userId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
    UPDATE SoboruWallets w
       SET w.balance = w.balance + :amount,
           w.lastCheckinDate = :today
     WHERE w.userId = :userId
       AND (w.lastCheckinDate IS NULL OR w.lastCheckinDate < :today)
  """)
    int addDailyBonusIfEligible(@Param("userId") Integer userId,
                                @Param("amount") BigDecimal amount,
                                @Param("today") LocalDate today);}
