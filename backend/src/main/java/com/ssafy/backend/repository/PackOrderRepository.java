package com.ssafy.backend.repository;

import com.ssafy.backend.domain.PackOrder;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PackOrderRepository extends JpaRepository<PackOrder, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from PackOrder o where o.id = :id")
    Optional<PackOrder> findByIdForUpdate(@Param("id") Long id);

    Optional<PackOrder> findByIdempotencyKey(String idempotencyKey);

    @Query("select coalesce(sum(o.quantity),0) from PackOrder o " +
            "where o.packId = :packId and o.buyerId = :buyerId")
    int sumPaidQuantityByBuyer(@Param("packId") Long packId, @Param("buyerId") Integer buyerId);

    int countByPackIdAndBuyerId(long packId, Integer userId);

    interface OrderRow {
        Long getOrderId();
        Integer getBuyerId();
        String getBuyerName();
        String getBuyerProfileImageBucket();
        String getBuyerProfileImageKey();
        Integer getNftSerialNum();
        Long getCardId();
        LocalDateTime getPurchasedAt();
    }

    @Query("""
        select 
            po.id as orderId,
            po.buyerId as buyerId,
            u.name as buyerName,
            u.profileImageBucket as buyerProfileImageBucket,
            u.profileImageKey as buyerProfileImageKey,
            n.serialNum as nftSerialNum,
            n.cardId as cardId,
            po.createdAt as purchasedAt
        from PackOrder po
        join po.items pri
        join pri.nft n
        join User u on u.id = po.buyerId
        where po.packId = :packId
        order by po.createdAt desc, pri.id desc
    """)
    List<OrderRow> findOrderRowsByPackId(@Param("packId") Long packId);

}
