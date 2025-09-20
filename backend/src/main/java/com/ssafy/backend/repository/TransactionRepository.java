package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Transaction;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Pageable;

import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction,Long> {

    @Query("""
        select t
        from Transaction t
        join fetch t.buyer b
        join fetch t.nft n
        where n.cardId = :cardId
          and t.status = com.ssafy.backend.enums.TransactionStatus.CONFIRMED
        order by t.createdAt desc
    """)
    List<Transaction> findRecentCompletedByCardId(
            @Param("cardId") Integer cardId,
            Pageable pageable
    );

    @Query("""
        select t
        from Transaction t
        join fetch t.nft n
        where (t.buyer.id = :userId or t.seller.id = :userId)
          and t.status = com.ssafy.backend.enums.TransactionStatus.CONFIRMED
        order by t.createdAt desc
    """)
    List<Transaction> findRecentCompletedTopNByUser(
            @Param("userId") Integer userId,
            Pageable pageable
    );
}
