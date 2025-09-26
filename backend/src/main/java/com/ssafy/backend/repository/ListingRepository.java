package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Listing;
import com.ssafy.backend.domain.NFT;
import com.ssafy.backend.enums.ListingStatus;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

public interface ListingRepository extends JpaRepository<Listing, Long> {

    // 구매/취소 시 동시성 제어용 잠금
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select l from Listing l where l.id = :id")
    Optional<Listing> findByIdForUpdate(@Param("id") Long id);

    // 활성 리스팅 전체(만료 제외)
    @Query("""
           select l from Listing l
           where l.status = :status
             and l.expiresAt > :now
           order by l.createdAt desc
           """)
    List<Listing> findActiveAll(@Param("status") ListingStatus status,
                                @Param("now") Timestamp now);

    // 특정 NFT의 활성 리스팅 존재 여부
    @Query("""
           select l from Listing l
           where l.nft.id = :nftId
             and l.status = :status
             and l.expiresAt > :now
           """)
    List<Listing> findActiveByNftId(@Param("nftId") Long nftId,
                                    @Param("status") ListingStatus status,
                                    @Param("now") Timestamp now);

    // (선택) 카드별 조회: Nft.card.id로 필터 (엔티티에 card 연관이 있을 때)
    @Query("""
           select l from Listing l
           join fetch l.seller s
           join fetch l.nft n
           where l.nft.cardId = :cardId
             and l.status = :status
             and l.expiresAt > :now
           order by l.createdAt desc
           """)
    List<Listing> findActiveByCardId(@Param("cardId") Long cardId,
                                     @Param("status") ListingStatus status,
                                     @Param("now") Timestamp now);

    boolean existsByNft(NFT n);

    boolean existsByNftAndStatus(NFT nft, ListingStatus status);

    @Query("""
           select count(*) from Listing l
           where l.status = :status
           """)
    long findstatusAllcount(@Param("status") ListingStatus status);

    @Query("""
        select (count(l) > 0)
        from Listing l
        where l.seller.id = :userId
          and l.status = com.ssafy.backend.enums.ListingStatus.ACTIVE
          and l.expiresAt > CURRENT_TIMESTAMP
    """)
    boolean existsActiveBySellerId(@Param("userId") Integer userId);
}
