package com.ssafy.backend.repository;

import com.ssafy.backend.domain.PackOrder;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PackOrderRepository extends JpaRepository<PackOrder, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from PackOrder o where o.id = :id")
    Optional<PackOrder> findByIdForUpdate(@Param("id") Long id);

    Optional<PackOrder> findByIdempotencyKey(String idempotencyKey);

    @Query("select coalesce(sum(o.quantity),0) from PackOrder o " +
       "where o.packId = :packId and o.buyerId = :buyerId " +
       "and o.status = com.ssafy.backend.enums.PackOrderStatus.PAID")
    int sumPaidQuantityByBuyer(@Param("packId") Integer packId, @Param("buyerId") Integer buyerId);
}
