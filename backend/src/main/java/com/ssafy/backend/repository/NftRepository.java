package com.ssafy.backend.repository;

import com.ssafy.backend.domain.NFT;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.ssafy.backend.dto.NftDtos;
import com.ssafy.backend.dto.NftOwnerDto;

import java.util.Optional;

public interface NftRepository extends JpaRepository<NFT, Long> {

    List<NFT> findByOwnerIdOrderByCreatedAtDesc(Integer ownerId);

    @Query("""
    select new com.ssafy.backend.dto.NftOwnerDto(
        n.id,
        n.cardId,
        n.serialNum,
        n.ownerId,
        u.name,
        u.profileImageBucket,
        u.profileImageKey
    )
    from NFT n
    join User u on u.id = n.ownerId
    where n.cardId = :cardId
    order by n.serialNum asc
""")
    List<NftOwnerDto> findOwnersByCardId(@Param("cardId") Long cardId);

    @Query("""
    select new com.ssafy.backend.dto.NftOwnerDto(
        n.id,
        n.cardId,
        n.serialNum,
        n.ownerId,
        u.name,
        u.profileImageBucket,
        u.profileImageKey
    )s
    from NFT n
    join User u on u.id = n.ownerId
    where n.cardId = :cardId and n.serialNum = :serialNum
""")
    Optional<NftOwnerDto> findOwnerByCardIdAndSerial(
            @Param("cardId") Long cardId,
            @Param("serialNum") Integer serialNum
    );

    @Query("""
        select distinct n.ownerId
        from NFT n
        where n.cardId = :cardId
    """)
    List<Integer> findDistinctOwnerIdsByCardId(@Param("cardId") Integer cardId);

    @Query("""
        select n
        from NFT n
        where n.cardId = :cardId
    """)
    List<NFT> findByCardId(@Param("cardId") Long cardId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select n from NFT n where n.id = :id")
    Optional<NFT> findByIdForUpdate(@Param("id") Long id);

    @Query("""
        select n.id, n.tokenId
        from NFT n
        where n.ownerId = :ownerId
    """)
    List<NftDtos.Verification> findIdInformByOwnerId(@Param("ownerId") Integer ownerId);

    @Query("""
    select 
        n.id,
        n.tokenId,
        n.serialNum,
        c.title,
        c.imgFilename,
        c.imgCid,
        c.quantity,
        i.name,
        u.name
    from NFT n
    join Card c on n.cardId = c.id
    join Idol i on c.idolId = i.id
    join User u on c.authorId = u.id
    where n.id in :ids
    """)
    List<NftDtos.MyPage> findNftOverviewByIds(@Param("ids") List<Long> ids);

    @Query("SELECT COUNT(DISTINCT n.ownerId) FROM NFT n")
    long countDistinctOwnerId();
}
