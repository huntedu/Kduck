package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Card;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Repository
public interface CardRepository extends JpaRepository<Card,Integer> {

    // 리빌 중 경합 방지를 위해 해당 팩의 카드 행들을 쓰기 잠금으로 조회
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Card c where c.pack.id = :packId")
    List<Card> findAllByPackIdForUpdate(@Param("packId") Integer packId);

    // 남은 수량 합 (선택: 재고 진단/보호용)
    @Query("select coalesce(sum(c.currentQuantity),0) from Card c where c.pack.id = :packId")
    Optional<Integer> sumRemainingByPackId(@Param("packId") Integer packId);

    // 선택 카드 1개 차감 (동시성 안전, 0 이하 방지)
    @Modifying
    @Query("update Card c set c.currentQuantity = c.currentQuantity - 1 " +
            "where c.id = :id and c.currentQuantity > 0")
    int decrementCurrentQuantity(@Param("id") Integer id);

    Card findById(Long cardId);

    @Query("select c.title from Card c where c.id = :cardId")
    String getCardNameById(@Param("cardId") Long cardId);


    public interface PublicCardListProjection {
        Card getCard();
        String  getPackName();
        Integer getSellCount();
        Integer getRevealCount();
    }


    @Query("""
    select
        c as card,
        p.title as packName,
        count(distinct case when l.status = com.ssafy.backend.enums.ListingStatus.ACTIVE then 1 end) as sellCount,
        count(distinct n.id) as revealCount
    from Card c
    join c.pack p
    left join NFT n on n.cardId = c.id
    left join Listing l on l.nft = n
    where p.startsAt < CURRENT_TIMESTAMP
    group by c, p.title
    order by c.createdAt desc
    """)
    List<PublicCardListProjection> findAllPublic();


    @Query("""
        select
            c as card,
            p.title       as packName,
            0             as sellCount,
            count(n.id)   as revealCount
        from Card c
        join c.pack p
        left join NFT n on n.cardId = c.id
        where c.id = :cardId
        group by c, p.title
        order by c.createdAt desc
    """)
    PublicCardListProjection findByIdwithPackname(Integer cardId);

}