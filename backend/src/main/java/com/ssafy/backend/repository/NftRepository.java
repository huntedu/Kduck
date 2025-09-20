package com.ssafy.backend.repository;

import com.ssafy.backend.domain.NFT;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.ssafy.backend.dto.NftOwnerDto;

import jakarta.persistence.LockModeType;

import java.util.Optional;

public interface NftRepository extends JpaRepository<NFT, Long> {

    List<NFT> findByOwnerId(Integer ownerId);

    // 목록: cardId 전체 시리얼과 소유자
    @Query("""
      select new com.ssafy.backend.dto.NftOwnerDto(
        n.id, n.cardId, n.serialNum, u.id
      )
      from NFT n
      join User u on u.id = n.ownerId
      where n.cardId = :cardId
      order by n.serialNum asc
    """)
    List<NftOwnerDto> findOwnersByCardId(@Param("cardId") Long cardId);

    // 단건: 특정 시리얼
    @Query("""
      select new com.ssafy.backend.dto.NftOwnerDto(
        n.id, n.cardId, n.serialNum, u.id
      )
      from NFT n
      join User u on u.id = n.ownerId
      where n.cardId = :cardId and n.serialNum = :serialNum
    """)
    Optional<NftOwnerDto> findOwnerByCardIdAndSerial(
        @Param("cardId") Long cardId,
        @Param("serialNum") Integer serialNum
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select n from NFT n where n.id = :id")
    Optional<NFT> findByIdForUpdate(@Param("id") Long id);
}

