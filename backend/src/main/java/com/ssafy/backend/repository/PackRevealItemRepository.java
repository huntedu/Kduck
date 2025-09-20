package com.ssafy.backend.repository;

import com.ssafy.backend.domain.PackRevealItem;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface PackRevealItemRepository extends JpaRepository<PackRevealItem, Long> {

    List<PackRevealItem> findAllByPackOrder_Id(Long orderId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from PackRevealItem i where i.packOrder.id = :oid")
    List<PackRevealItem> findAllByPackOrderIdForUpdate(@Param("oid") Long orderId);
}
