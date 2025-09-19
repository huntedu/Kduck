package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Offer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;

@Repository
public interface OfferRepository extends JpaRepository<Offer, Integer> {
    @Query("""
        select case when count(o) > 0 then true else false end
        from Offer o
        where o.buyer.id = :buyerId
          and o.card.id = :cardId
          and o.status = com.ssafy.backend.enums.OfferStatus.PENDING
          and o.price = :price
    """)
    boolean existsPendingCardOffer(Integer buyerId, Integer cardId, BigDecimal price);
}
