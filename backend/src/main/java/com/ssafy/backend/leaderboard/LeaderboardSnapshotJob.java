package com.ssafy.backend.leaderboard;


import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.s3.S3UrlService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.redis.core.RedisCallback;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
@ConditionalOnProperty(name = "redis.enabled", havingValue = "true")
public class LeaderboardSnapshotJob {


    private final StringRedisTemplate redis;
    private final LeaderboardRepository repo;
    private final ObjectMapper objectMapper;
    private final S3UrlService s3UrlService;
    private final IPFSService  ipfsService;

    private static final int INTERVAL_SECONDS = 600;
    private static final int TTL_SECONDS = 48 * 3600;
    private static final int TOP_LIMIT = 100;

    private final String profileBucket = "soboro-profile";

    /** 앱 기동 후 3초 뒤 웜업 스냅샷 1회 */
    @EventListener(ApplicationReadyEvent.class)
    public void warmup() {
        log.info("Leaderboard warmup snapshot start");
        snapshotOnce();
        log.info("Leaderboard warmup snapshot done");
    }

    /** 10분마다 실행, 앱 기동 10초 후 첫 실행 */
    @Scheduled(fixedDelay = INTERVAL_SECONDS * 1000L, initialDelay = 10_000L)
    public void scheduled() {
        log.info("Leaderboard scheduled snapshot tick");
        snapshotOnce();
    }

    public void snapshotOnce() {
        long nowMs  = System.currentTimeMillis();
        long bucket = (nowMs / (INTERVAL_SECONDS * 1000L)) * (INTERVAL_SECONDS * 1000L);

        // Redis Keys
        String nftKey      = "lb:nft:max:" + bucket;
        String nftMetaKey  = nftKey + ":meta";
        String userKey     = "lb:user:max:" + bucket;
        String userMetaKey = userKey + ":meta";
        String upKey       = "lb:user:buy:max:" + bucket;
        String upMetaKey   = upKey + ":meta";
        String idolKey     = "lb:idol:sum:" + bucket;
        String idolMetaKey = idolKey + ":meta";
        String groupKey    = "lb:group:sum:" + bucket;
        String groupMetaKey= groupKey + ":meta";

        // Query
        List<Map<String, Object>> topNfts, topUsers, topUserPurchases, topIdols, topGroups;
        try {
            topNfts          = repo.findTopNft(TOP_LIMIT);
            topUsers         = repo.findTopUser(TOP_LIMIT);
            topUserPurchases = repo.findTopUserTotalPurchase(TOP_LIMIT);
            topIdols         = repo.findTopIdolSum(TOP_LIMIT);
            topGroups        = repo.findTopGroupSum(TOP_LIMIT);
        } catch (Exception e) {
            log.error("snapshot query failed", e);
            return;
        }

        boolean allEmpty =
                (topNfts == null || topNfts.isEmpty()) &&
                (topUsers == null || topUsers.isEmpty()) &&
                (topUserPurchases == null || topUserPurchases.isEmpty()) &&
                (topIdols == null || topIdols.isEmpty()) &&
                (topGroups == null || topGroups.isEmpty());

        if (allEmpty) {
            log.warn("snapshot data empty; skip writing to Redis (bucket={})", bucket);

        }

        redis.executePipelined((RedisCallback<?>) (conn) -> {

            /* (A) NFT 가격 랭킹 */
            if (topNfts != null && !topNfts.isEmpty()) {
                for (Map<String, Object> row : topNfts) {
                    try {
                        Long nftId    = ((Number) row.get("nft_id")).longValue();
                        Long cardId =  ((Number) row.get("card_id")).longValue();
                        String serial = String.valueOf(row.get("serial_number")) ;
                        Integer price = ((Number) row.get("nft_price")).intValue();
                        String title  = (String)  row.get("card_title");
                        String cover  = ipfsSafe((String) row.get("img_cid"), (String) row.get("img_filename"));

                        String metaJson = objectMapper.writeValueAsString(
                                new LeaderboardDtos.NftMeta(nftId, cardId, title, serial, price, cover)
                        );
                        conn.zAdd(nftKey.getBytes(), price.doubleValue(), String.valueOf(nftId).getBytes());
                        conn.hSet(nftMetaKey.getBytes(), String.valueOf(nftId).getBytes(), metaJson.getBytes());
                    } catch (Exception ex) {
                        log.warn("nft snapshot row skip", ex);
                    }
                }
                conn.expire(nftKey.getBytes(), TTL_SECONDS);
                conn.expire(nftMetaKey.getBytes(), TTL_SECONDS);
            }
            conn.set("lb:nft:max:latest".getBytes(), String.valueOf(bucket).getBytes());

            /* (B) 유저별 Top NFT 랭킹 */
            if (topUsers != null && !topUsers.isEmpty()) {
                for (Map<String, Object> row : topUsers) {
                    try {
                        Integer userId   = (Integer) row.get("user_id");
                        String  userName = (String)  row.get("user_name");
                        String  profile  = s3PresignedOrNull(profileBucket, (String) row.get("profile_image_key"));

                        Integer price    = ((Number) row.get("nft_price")).intValue();
                        Long    nftId    = ((Number) row.get("nft_id")).longValue();
                        String serial = String.valueOf(row.get("serial_number")) ;
                        String  cover    = ipfsSafe((String) row.get("img_cid"), (String) row.get("img_filename"));

                        String metaJson = objectMapper.writeValueAsString(
                                new LeaderboardDtos.UserMeta(
                                        userId, userName, profile, price,
                                        new LeaderboardDtos.UserMeta.MiniTopNft(nftId, serial, cover)
                                )
                        );
                        conn.zAdd(userKey.getBytes(), price.doubleValue(), String.valueOf(userId).getBytes());
                        conn.hSet(userMetaKey.getBytes(), String.valueOf(userId).getBytes(), metaJson.getBytes());
                    } catch (Exception ex) {
                        log.warn("userTop snapshot row skip", ex);
                    }
                }
                conn.expire(userKey.getBytes(), TTL_SECONDS);
                conn.expire(userMetaKey.getBytes(), TTL_SECONDS);
            }
            conn.set("lb:user:max:latest".getBytes(), String.valueOf(bucket).getBytes());

            /* (C) 유저 총 구매액 랭킹 */
            if (topUserPurchases != null && !topUserPurchases.isEmpty()) {
                for (Map<String, Object> row : topUserPurchases) {
                    try {
                        Integer userId   = (Integer) row.get("user_id");
                        String  userName = (String)  row.get("user_name");
                        String  profile  = s3PresignedOrNull(profileBucket, (String) row.get("profile_image_key"));
                        Long    total    = ((Number) row.get("total_purchase")).longValue();

                        // Map.of는 null 불가 → HashMap 사용
                        Map<String, Object> meta = new HashMap<>();
                        meta.put("userId", userId);
                        meta.put("userName", userName);
                        meta.put("userProfileImageUrl", profile); // null ok
                        meta.put("totalPurchaseAmount", total);

                        String metaJson = objectMapper.writeValueAsString(meta);

                        conn.zAdd(upKey.getBytes(), total.doubleValue(), String.valueOf(userId).getBytes());
                        conn.hSet(upMetaKey.getBytes(), String.valueOf(userId).getBytes(), metaJson.getBytes());
                    } catch (Exception ex) {
                        log.warn("userBuy snapshot row skip", ex);
                    }
                }
                conn.expire(upKey.getBytes(), TTL_SECONDS);
                conn.expire(upMetaKey.getBytes(), TTL_SECONDS);
            }
            conn.set("lb:user:buy:max:latest".getBytes(), String.valueOf(bucket).getBytes());

            /* (D) 아이돌 합계 랭킹 */
            if (topIdols != null && !topIdols.isEmpty()) {
                for (Map<String, Object> row : topIdols) {
                    try {
                        Integer idolId    = (Integer) row.get("idol_id");
                        String  idolName  = (String)  row.get("idol_name");
                        Integer groupId   = (Integer) row.get("group_id");
                        String  groupName = (String)  row.get("group_name");
                        String  idolKey0  = (String)  row.get("idol_img_key");
                        Long    total     = ((Number) row.get("total_price")).longValue();

                        String idolImageUrl = s3PresignedOrNull(profileBucket, idolKey0);

                        Map<String, Object> meta = new HashMap<>();
                        meta.put("idolId", idolId);
                        meta.put("idolName", idolName);
                        meta.put("groupId", groupId);
                        meta.put("groupName", groupName);
                        meta.put("idolImageUrl", idolImageUrl); // null ok
                        meta.put("totalPrice", total);

                        String metaJson = objectMapper.writeValueAsString(meta);

                        conn.zAdd(idolKey.getBytes(), total.doubleValue(), String.valueOf(idolId).getBytes());
                        conn.hSet(idolMetaKey.getBytes(), String.valueOf(idolId).getBytes(), metaJson.getBytes());
                    } catch (Exception ex) {
                        log.warn("idolSum snapshot row skip", ex);
                    }
                }
                conn.expire(idolKey.getBytes(), TTL_SECONDS);
                conn.expire(idolMetaKey.getBytes(), TTL_SECONDS);
            }
            conn.set("lb:idol:sum:latest".getBytes(), String.valueOf(bucket).getBytes());

            /* (E) 그룹 합계 랭킹 */
            if (topGroups != null && !topGroups.isEmpty()) {
                for (Map<String, Object> row : topGroups) {
                    try {
                        Integer groupId    = (Integer) row.get("group_id");
                        String  groupName  = (String)  row.get("group_name");
                        String  groupKey0  = (String)  row.get("group_img_key");
                        Long    total      = ((Number) row.get("total_price")).longValue();

                        String groupImageUrl = s3PresignedOrNull(profileBucket, groupKey0);

                        Map<String, Object> meta = new HashMap<>();
                        meta.put("groupId", groupId);
                        meta.put("groupName", groupName);
                        meta.put("groupImageUrl", groupImageUrl); // null ok
                        meta.put("totalPrice", total);

                        String metaJson = objectMapper.writeValueAsString(meta);

                        conn.zAdd(groupKey.getBytes(), total.doubleValue(), String.valueOf(groupId).getBytes());
                        conn.hSet(groupMetaKey.getBytes(), String.valueOf(groupId).getBytes(), metaJson.getBytes());
                    } catch (Exception ex) {
                        log.warn("groupSum snapshot row skip", ex);
                    }
                }
                conn.expire(groupKey.getBytes(), TTL_SECONDS);
                conn.expire(groupMetaKey.getBytes(), TTL_SECONDS);
            }
            conn.set("lb:group:sum:latest".getBytes(), String.valueOf(bucket).getBytes());

            return null;
        });
    }

    // === helpers ===
    private String ipfsSafe(String cid, String filename) {
        try {
            if (cid == null || filename == null) return null;
            return ipfsService.toIpfsUrl(cid, filename);
        } catch (Exception e) {
            log.debug("ipfsSafe failed cid={}, file={}", cid, filename, e);
            return null;
        }
    }

    private String s3PresignedOrNull(String bucket, String key) {
        try {
            if (key == null) return null;
            return s3UrlService.presignedGet(bucket, key, Duration.ofMinutes(10));
        } catch (Exception e) {
            log.debug("s3PresignedOrNull failed bucket={}, key={}", bucket, key, e);
            return null;
        }
    }

}
