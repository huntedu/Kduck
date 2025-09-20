package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Offer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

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
                                                      @Param("price") java.math.BigDecimal price,
                                                      @Param("nftIds") List<Long> nftIds);

    @Query("""
        select o
        from Offer o
            join fetch o.buyer b
            left join fetch o.nft n
            left join fetch o.card c
        where o.seller.id = :userId
        order by o.createdAt desc
    """)
    List<Offer> findAllBySellerIdWithBuyerAndNft(Integer userId);

    @Query("""
        select o
        from Offer o
            join fetch o.seller b
            left join fetch o.nft n
            left join fetch o.card c
        where o.buyer.id = :userId
        order by o.createdAt desc
    """)
    List<Offer> findAllByBuyerIdWithSellerAndNft(Integer userId);
}
