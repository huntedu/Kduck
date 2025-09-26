package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Pack;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Repository
public interface PackRepository extends JpaRepository<Pack,Integer> {

    interface PackListProjection {
        Integer getPackId();
        String  getTitle();
        String  getProviderName();
        Integer getPrice();
        Timestamp getStartsAt();
        Timestamp getEndsAt();
        Integer getCurrentQuantity();
        Integer getQuantity();
        String  getCoverImageBucket();
        String  getCoverImageKey();
        String  getStatus();
        Integer getPerWalletLimit();
        Integer getPerPackLimit();
    }

    @Query(value = """
    SELECT
      p.id                 AS packId,
      p.title              AS title,
      prov.name            AS providerName,
      p.price              AS price,
      p.starts_at          AS startsAt,
      p.ends_at            AS endsAt,
      COALESCE(p.current_quantity, p.quantity) AS currentQuantity,
      p.quantity           AS quantity,
      p.cover_image_bucket AS coverImageBucket,
      p.cover_image_key    AS coverImageKey,
      p.per_wallet_limit AS perWalletLimit,
      p.per_pack_limit AS perPackLimit,
      CASE
        WHEN p.starts_at IS NOT NULL AND p.starts_at >  CURRENT_TIMESTAMP THEN 'UPCOMING'
        WHEN p.ends_at   IS NOT NULL AND p.ends_at   <= CURRENT_TIMESTAMP THEN 'ENDED'
        WHEN COALESCE(p.current_quantity, p.quantity) <= 0 THEN 'SOLD_OUT'
        ELSE 'PUBLIC'
      END                 AS status
    FROM packs p
    LEFT JOIN users prov ON prov.id = p.provider_id
    WHERE
      (
        :status = 'public'
        AND (p.starts_at IS NULL OR p.starts_at <= CURRENT_TIMESTAMP)
        AND (p.ends_at   IS NULL OR p.ends_at   >  CURRENT_TIMESTAMP)
      )
      OR (
        :status = 'unpublic'
        AND p.starts_at > CURRENT_TIMESTAMP
      )
      OR (
        :status = 'all'
      )
    ORDER BY
      CASE WHEN :status = 'unpublic' THEN p.starts_at END ASC NULLS LAST,
      CASE WHEN :status <> 'unpublic' THEN p.starts_at END DESC NULLS LAST,
      p.id DESC
    LIMIT :limit
    """, nativeQuery = true)
    List<PackListProjection> findPacksByStatus(@Param("status") String status,
                                               @Param("limit") int limit);


    interface PackHeaderProjection {
        Integer getPackId();
        String  getTitle();
        String  getDescription();
        String  getProviderName();
        Integer getPurchaseLimit();
        Integer getPackLimit();
        Integer getPrice();
        Timestamp getStartsAt();
        Timestamp getEndsAt();
        Integer getCurrentQuantity();
        Integer getQuantity();
        String  getCoverImageBucket();
        String  getCoverImageKey();
        String  getStatus();
    }

    @Query(value = """
SELECT
  p.id                                  AS packId,
  p.title                               AS title,
  p.description                         AS description,
  prov.name                             AS providerName,
  p.per_wallet_limit                    AS purchaseLimit,
  p.per_pack_limit                      AS packLimit,
  p.price                               AS price,
  p.starts_at                           AS startsAt,
  p.ends_at                             AS endsAt,
  COALESCE(p.current_quantity, p.quantity) AS currentQuantity,
  p.quantity                            AS quantity,
  p.cover_image_bucket                  AS coverImageBucket,
  p.cover_image_key                     AS coverImageKey,
  CASE
    WHEN p.starts_at IS NOT NULL AND p.starts_at >  CURRENT_TIMESTAMP THEN 'UPCOMING'
    WHEN p.ends_at   IS NOT NULL AND p.ends_at   <= CURRENT_TIMESTAMP THEN 'ENDED'
    WHEN COALESCE(p.current_quantity, p.quantity) <= 0 THEN 'SOLD_OUT'
    ELSE 'PUBLIC'
  END                                    AS status
FROM packs p
LEFT JOIN users prov ON prov.id = p.provider_id
WHERE p.id = :packId
""", nativeQuery = true)
    Optional<PackHeaderProjection> findPackHeader(@Param("packId") Integer packId);

    interface CompositionProjection {
        Integer getCardId();
        String  getCardTitle();
        String  getArtistName();
        String  getimgCid();
        String  getimgFilename();
        Integer getQuantity();
        Integer getCurrentQuantity();
    }

    @Query(value = """
  SELECT
    c.id                 AS cardId,
    c.title              AS cardTitle,
    COALESCE(c.author_name, au.name) AS artistName,
    c.img_filename AS imgFilename,
    c.img_cid    AS imgCid,
    c.quantity           AS quantity,
    c.current_quantity   AS currentQuantity
  FROM cards c
  LEFT JOIN users au ON au.id = c.author_id
  WHERE c.pack_id = :packId
  ORDER BY c.id
""", nativeQuery = true)
    List<CompositionProjection> findComposition(@Param("packId") Integer packId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Pack p where p.id = :id")
    Optional<Pack> findByIdForUpdate(@Param("id") Integer id);
}