package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Offer;
import com.ssafy.backend.enums.OfferStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface OfferRepository extends JpaRepository<Offer, Integer> {
    @Query("""
        select o.nft.id
        from Offer o
        where o.buyer.id = :buyerId
          and o.status = com.ssafy.backend.enums.OfferStatus.PENDING
          and o.price  = :price
          and o.nft.id in :nftIds
    """)
    List<Long> findPendingOfferNftIdsForBuyerAndPrice(@Param("buyerId") Integer buyerId,
                                                      @Param("price") BigDecimal price,
                                                      @Param("nftIds") List<Long> nftIds);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        select o from Offer o
        where o.nft.id = :nftId
          and o.status = com.ssafy.backend.enums.OfferStatus.PENDING
    """)
    List<Offer> findPendingByNft(@Param("nftId") Long nftId);

    @Query("""
        select o
        from Offer o
            join fetch o.buyer b
            left join fetch o.nft n
            left join fetch o.card c
        where o.seller.id = :userId
        order by o.createdAt desc
    """)
    List<Offer> findAllBySellerIdWithBuyerAndNft(@Param("userId") Integer userId);


    @Query("""
        select o
        from Offer o
            join fetch o.seller s
            left join fetch o.nft n
            left join fetch o.card c
        where o.buyer.id = :userId
        order by o.createdAt desc
    """)
    List<Offer> findAllByBuyerIdWithSellerAndNft(@Param("userId") Integer userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        select o from Offer o
        where o.nft.id = :nftId
          and o.status = com.ssafy.backend.enums.OfferStatus.PENDING
          and o.id <> :offerId
    """)
    List<Offer> findPendingCompetitorsForNft(@Param("nftId") Long nftId, @Param("offerId") Integer offerId);

    @Query("""
      select count(o) from Offer o
      where o.batchId = :batchId and o.status = com.ssafy.backend.enums.OfferStatus.ACCEPTED
    """)
    long countAcceptedInBatch(@Param("batchId") String batchId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
      select o from Offer o
      where o.batchId = :batchId and o.status = com.ssafy.backend.enums.OfferStatus.PENDING
    """)
    List<Offer> findPendingSiblings(@Param("batchId") String batchId);

    List<Offer> findByBatchId(String batchId);

    @Query("""
      select count(*) from Offer o
      where o.status = :offerStatus
    """)
    long findstatusAllcount(OfferStatus offerStatus);

    @Query("""
    select (count(o) > 0)
    from Offer o
    where o.buyer.id = :buyerId
      and o.status = com.ssafy.backend.enums.OfferStatus.PENDING
      and o.card.id = :cardId
""")
    boolean existsPendingByBuyerAndCard(@Param("buyerId") Integer buyerId,
                                        @Param("cardId") Integer cardId);

    @Query("""
        select (count(o) > 0)
        from Offer o
        where (o.buyer.id = :userId or o.seller.id = :userId)
          and o.status in :status
    """)
    boolean existsActiveByUserId(@Param("userId") Integer userId,
                                 @Param("status") OfferStatus status);

}
