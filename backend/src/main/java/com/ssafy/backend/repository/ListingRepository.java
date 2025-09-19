package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Listings;
import com.ssafy.backend.enums.ListingStatus;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ListingRepository extends JpaRepository<Listings, Long> {

    // 구매/취소 시 동시성 제어용 잠금
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select l from Listings l where l.id = :id")
    Optional<Listings> findByIdForUpdate(@Param("id") Long id);

    // 활성 리스팅 전체(만료 제외)
    @Query("""
           select l from Listings l
           where l.status = :status
             and l.expiresAt > :now
           order by l.createdAt desc
           """)
    List<Listings> findActiveAll(@Param("status") ListingStatus status,
                                @Param("now") LocalDateTime now);

    // 특정 NFT의 활성 리스팅 존재 여부
    @Query("""
           select l from Listings l
           where l.nft.id = :nftId
             and l.status = :status
             and l.expiresAt > :now
           """)
    List<Listings> findActiveByNftId(@Param("nftId") Long nftId,
                                    @Param("status") ListingStatus status,
                                    @Param("now") LocalDateTime now);

    // (선택) 카드별 조회: Nft.card.id로 필터 (엔티티에 card 연관이 있을 때)
    @Query("""
           select l from Listings l
           where l.nft.cardId = :cardId
             and l.status = :status
             and l.expiresAt > :now
           order by l.createdAt desc
           """)
    List<Listings> findActiveByCardId(@Param("cardId") Long cardId,
                                     @Param("status") ListingStatus status,
                                     @Param("now") LocalDateTime now);
}
