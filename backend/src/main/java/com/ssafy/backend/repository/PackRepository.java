package com.ssafy.backend.repository;

import com.ssafy.backend.domain.Pack;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.List;

@Repository
public interface PackRepository extends JpaRepository<Pack,Integer> {

    interface PackListProjection {
        Integer getPackId();
        String  getPackName();
        String  getProviderName();
        Integer getPrice();
        Timestamp getStartsAt();
        Timestamp getEndsAt();
        Integer getRemainingSlots();
        Integer getTotalSlots();
        String  getCoverImageUrl();
    }

    @Query(value = """
    SELECT
      p.id                         AS packId,
      p.name                       AS packName,
      prov.name                    AS providerName,
      p.price                      AS price,
      p.starts_at                  AS startsAt,
      p.ends_at                    AS endsAt,
      p.slots AS remainingSlots,
      p.slots                      AS totalSlots,
      p.cover_image_url            AS coverImageUrl
    FROM packs p
    JOIN users prov ON prov.id = p.provider_id
    LEFT JOIN pack_composition pc ON pc.pack_id = p.id
    WHERE
      ( :status = 'public'
        AND (p.starts_at IS NULL OR p.starts_at <= :now)
        AND (p.ends_at   IS NULL OR p.ends_at   >  :now)
      )
      OR ( :status = 'unpublic' AND p.starts_at > :now )
      OR ( :status = 'all' )
    GROUP BY
      p.id, p.description, prov.name, p.price, p.starts_at, p.ends_at, p.slots, p.cover_image_url
    ORDER BY p.starts_at DESC NULLS LAST, p.id DESC
    LIMIT :limit
    """, nativeQuery = true)
    List<PackListProjection> findPacksByStatus(
            @Param("status") String status,
            @Param("now") Timestamp now,
            @Param("limit") int limit
    );
}
