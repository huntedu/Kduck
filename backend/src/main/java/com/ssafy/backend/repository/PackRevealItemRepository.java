package com.ssafy.backend.repository;

import com.ssafy.backend.domain.PackRevealItem;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PackRevealItemRepository extends JpaRepository<PackRevealItem, Long> {
    List<PackRevealItem> findAllByPackReveal_Id(Long revealId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from PackRevealItem i where i.packReveal.id = :rid")
    List<PackRevealItem> findAllByPackRevealIdForUpdate(@Param("rid") Long revealId);
}
