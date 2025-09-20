package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Wishlist;
import com.ssafy.backend.dto.WishlistDtos;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface WishlistRepository extends JpaRepository<Wishlist, Long> {

    // 단건 조회/존재 확인
    Optional<Wishlist> findByUser_IdAndCard_Id(Integer userId, Integer cardId);
    boolean existsByUser_IdAndCard_Id(Integer userId, Integer cardId);
    // 삭제
    void deleteByUser_IdAndCard_Id(Integer userId, Integer cardId);
    // 카드별 위시 수 (단건)
    @Query("select count(w) from Wishlist w where w.card.id = :cardId")
    long countByCardId(@Param("cardId") Integer cardId);

    // 카드별 위시 수 (복수 카드 일괄)
    @Query("""
           select w.card.id as cardId, count(w) as cnt
           from Wishlist w
           where w.card.id in :cardIds
           group by w.card.id
           """)
    List<CardWishCountProjection> countByCardIds(@Param("cardIds") Collection<Integer> cardIds);

    // 프로필 페이지: 해당 유저가 찜한 카드 목록 (가벼운 Projection)
    interface ProfileRow {
        Integer getCardId();
        String getCardTitle();
        String getimgCid();
        String getimgFilename();
        String getvideoCid();
        String getvideoFilename();
    }

    @Query("""
           select 
             c.id        as cardId,
             c.title     as cardTitle,
             c.imgCid       as imgcid,
             c.imgFilename  as imgfilename,
             c.videoCid as videocid,
             c.videoFilename as videofilename
           from Wishlist w
           join w.card c
           where w.user.id = :userId
           """)
    List<ProfileRow> findProfileWishlistRows(@Param("userId") Integer userId);

    // 필요 시 페이징 버전도 제공
    Page<Wishlist> findAllByUser_Id(Integer userId, Pageable pageable);

    // ====== Projection ======
    interface CardWishCountProjection {
        Integer getCardId();
        long getCnt();
    }
}
