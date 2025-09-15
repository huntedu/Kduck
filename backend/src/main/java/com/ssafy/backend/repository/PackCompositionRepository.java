package com.ssafy.backend.repository;

import com.ssafy.backend.domain.PackComposition;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PackCompositionRepository extends JpaRepository<PackComposition,Integer> {
<<<<<<< HEAD
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from PackComposition c where c.pack.id = :packId")
    List<PackComposition> findAllByPackIdForUpdate(@Param("packId") Long packId);

    @Query("select coalesce(sum(c.currentQuantity),0) from PackComposition c where c.pack.id = :packId")
    Optional<Integer> sumRemainingByPackId(@Param("packId") Integer packId);

    @Modifying
    @Query("update PackComposition c set c.currentQuantity = c.currentQuantity - 1 " +
       "where c.id = :id and c.currentQuantity > 0")
    int decrementCurrentQuantity(@Param("id") Integer id);

=======
    boolean existsByCard_Id(Integer cardId);
>>>>>>> develop
}
