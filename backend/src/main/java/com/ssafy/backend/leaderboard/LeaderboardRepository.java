package com.ssafy.backend.leaderboard;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * LeaderboardRepository (JDBC)
 *
 * - 엔티티: nfts, cards, users  (제공하신 Entity 기준)
 * - 가격 소스: pack_orders (최근 거래가를 NFT 현재가로 간주)
 *
 * 필드/테이블 가정 (필요 시 주석대로 변경):
 *   nfts(id, token_id, card_id, user_id)
 *   cards(id, title, cover_image_bucket, cover_image_key)
 *   users(id, name, profile_image_bucket, profile_image_key)
 *   pack_orders(id, nft_id, price, created_at)  <-- 최근 created_at이 최신가
 *
 * 인덱스 권장:
 *   CREATE INDEX IF NOT EXISTS idx_pack_orders_nftid_createdat ON pack_orders(nft_id, created_at DESC);
 *   CREATE INDEX IF NOT EXISTS idx_nfts_card_id ON nfts(card_id);
 *   CREATE INDEX IF NOT EXISTS idx_nfts_user_id ON nfts(user_id);
 */
@Repository
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class LeaderboardRepository {

    private final NamedParameterJdbcTemplate jdbc;

    /**
     * NFT 가격 랭킹 (NFT별 최신 거래가 기준)
     * 반환 컬럼:
     *  - nft_id, serial_number, nft_price, card_title, cover_image_bucket, cover_image_key
     */
    public List<Map<String, Object>> findTopNft(int limit) {
        String sql = """
        WITH latest_price AS (
          SELECT DISTINCT ON (t.nft_id)
                 t.nft_id,
                 t.price
          FROM transactions t
          WHERE t.status = 'CONFIRMED'           -- enum 문자열에 맞게 조정
          ORDER BY t.nft_id, t.created_at DESC
        )
        SELECT
          n.id               AS nft_id,
          c.id               AS card_id,
          n.serial_num         AS serial_number,
          lp.price           AS nft_price,
          c.title            AS card_title,
          c.img_filename,
          c.img_cid
        FROM nfts n
        JOIN latest_price lp ON lp.nft_id = n.id
        JOIN cards c         ON c.id = n.card_id
        WHERE lp.price > 0
        ORDER BY lp.price DESC, n.id ASC
        LIMIT :limit
        """;
        return jdbc.queryForList(sql, new MapSqlParameterSource("limit", limit));
    }


    /**
     * 유저별 Top NFT 랭킹 (해당 유저가 보유한 NFT 중 최신 거래가가 가장 높은 것)
     * 반환 컬럼:
     *  - user_id, user_name, profile_image_bucket, profile_image_key,
     *  - nft_id, serial_number, nft_price, cover_image_bucket, cover_image_key
     */
    public List<Map<String, Object>> findTopUser(int limit) {
        String sql = """
        WITH latest_price AS (
          SELECT DISTINCT ON (t.nft_id)
                 t.nft_id,
                 t.price
          FROM transactions t
          WHERE t.status = 'CONFIRMED'
          ORDER BY t.nft_id, t.created_at DESC
        ),
        user_nft_price AS (
          SELECT
            u.id       AS user_id,
            u.name     AS user_name,
            u.profile_image_bucket,
            u.profile_image_key,
            n.id       AS nft_id,
            n.serial_num AS serial_number,
            lp.price   AS nft_price,
            c.img_filename,
            c.img_cid
          FROM users u
          JOIN nfts n          ON n.user_id = u.id
          JOIN latest_price lp ON lp.nft_id = n.id
          JOIN cards c         ON c.id = n.card_id
          WHERE lp.price > 0
        ),
        user_top AS (
          SELECT DISTINCT ON (user_id)
            user_id, user_name, profile_image_bucket, profile_image_key,
            nft_id, serial_number, nft_price, img_filename, img_cid
          FROM user_nft_price
          ORDER BY user_id, nft_price DESC, nft_id ASC
        )
        SELECT *
        FROM user_top
        ORDER BY nft_price DESC, user_id ASC
        LIMIT :limit
        """;
        return jdbc.queryForList(sql, new MapSqlParameterSource("limit", limit));
    }


    public List<Map<String, Object>> findTopUserTotalPurchase(int limit) {
        String sql = """
            SELECT
              u.id   AS user_id,
              u.name AS user_name,
              u.profile_image_bucket,
              u.profile_image_key,
              SUM(COALESCE(t.price, 0)) AS total_purchase
            FROM transactions t
            JOIN users u ON u.id = t.buyer_id
            WHERE t.status = 'CONFIRMED'   -- enum 문자열 값에 맞게 조정
            GROUP BY u.id, u.name, u.profile_image_bucket, u.profile_image_key
            ORDER BY total_purchase DESC, u.id ASC
            LIMIT :limit
            """;
        return jdbc.queryForList(sql, new MapSqlParameterSource("limit", limit));
    }

    public List<Map<String, Object>> findTopIdolSum(int limit) {
        String sql = """
        SELECT
          i.id            AS idol_id,
          i.name          AS idol_name,
          i.idol_img_key  AS idol_img_key,
          g.id            AS group_id,
          g.name          AS group_name,
          g.group_img_key AS group_img_key,
          SUM(COALESCE(n.price, 0)) AS total_price
        FROM nfts n
        JOIN cards c  ON c.id = n.card_id
        JOIN idols i  ON i.id = c.idol_id
        JOIN groups g ON g.id = i.group_id
        WHERE COALESCE(n.price, 0) > 0
        GROUP BY i.id, i.name, i.idol_img_key, g.id, g.name, g.group_img_key
        HAVING SUM(n.price) > 0
        ORDER BY total_price DESC, i.id ASC
        LIMIT :limit
        """;
        return jdbc.queryForList(sql, new MapSqlParameterSource("limit", limit));
    }

    public List<Map<String, Object>> findTopGroupSum(int limit) {
        String sql = """
        SELECT
          g.id            AS group_id,
          g.name          AS group_name,
          g.group_img_key AS group_img_key,
          SUM(COALESCE(n.price, 0)) AS total_price
        FROM nfts n
        JOIN cards c  ON c.id = n.card_id
        JOIN idols i  ON i.id = c.idol_id
        JOIN groups g ON g.id = i.group_id
        WHERE COALESCE(n.price, 0) > 0
        GROUP BY g.id, g.name, g.group_img_key
        HAVING SUM(n.price) > 0
        ORDER BY total_price DESC, g.id ASC
        LIMIT :limit
        """;
        return jdbc.queryForList(sql, new MapSqlParameterSource("limit", limit));
    }
}
