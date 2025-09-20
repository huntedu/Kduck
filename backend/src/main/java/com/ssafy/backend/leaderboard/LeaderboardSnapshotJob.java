package com.ssafy.backend.leaderboard;


import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.s3.S3UrlService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.redis.core.RedisCallback;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class LeaderboardSnapshotJob {


    private final StringRedisTemplate redis;
    private final LeaderboardRepository repo;
    private final ObjectMapper objectMapper;
    private final S3UrlService s3UrlService;
    private final IPFSService  ipfsService;

    private static final int INTERVAL_SECONDS = 600;
    private static final int TTL_SECONDS = 48 * 3600;
    private static final int TOP_LIMIT = 100;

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
        snapshotOnce();
    }

    public void snapshotOnce() {
        long nowMs = System.currentTimeMillis();
        long bucket = (nowMs / (INTERVAL_SECONDS * 1000L)) * (INTERVAL_SECONDS * 1000L);

        // 1) 키 구성
        String nftKey     = "lb:nft:max:" + bucket;
        String nftMetaKey = nftKey + ":meta";

        String userKey     = "lb:user:max:" + bucket;      // 유저별 Top NFT 랭킹
        String userMetaKey = userKey + ":meta";

        String upKey     = "lb:user:buy:max:" + bucket;    // 유저 총 구매액 랭킹
        String upMetaKey = upKey + ":meta";

        // 2) 데이터 조회 (JDBC)
        List<Map<String, Object>> topNfts;
        List<Map<String, Object>> topUsers;
        List<Map<String, Object>> topUserPurchases;
        try {
            topNfts         = repo.findTopNft(TOP_LIMIT);              // NFT 가격 랭킹
            topUsers        = repo.findTopUser(TOP_LIMIT);             // 유저별 Top NFT 랭킹
            topUserPurchases= repo.findTopUserTotalPurchase(TOP_LIMIT);// 유저 총 구매액 랭킹
        } catch (Exception e) {
            log.error("snapshot query failed", e);
            return;
        }

        // 3) 모두 비어있으면 skip
        if ((topNfts == null || topNfts.isEmpty())
                && (topUsers == null || topUsers.isEmpty())
                && (topUserPurchases == null || topUserPurchases.isEmpty())) {
            log.warn("snapshot data empty; skip writing to Redis (bucket={})", bucket);
            return;
        }

        // 4) Redis 파이프라인 기록
        redis.executePipelined((RedisCallback<?>) (conn) -> {

            /* ===== (A) NFT 가격 랭킹: lb:nft:max:* ===== */
            if (topNfts != null) {
                for (Map<String, Object> row : topNfts) {
                    Integer nftId = (Integer) row.get("nft_id");
                    String serial = (String) row.get("serial_number");
                    Integer price = ((Number) row.get("nft_price")).intValue();
                    String title  = (String) row.get("card_title");

                    // 카드 커버 presigned URL
                    String coverUrl = ipfsService.toIpfsUrl(
                            (String) row.get("img_cid"),
                            (String) row.get("img_filename")
                    );

                    try {
                        String metaJson = objectMapper.writeValueAsString(
                                new LeaderboardDtos.NftMeta(nftId, title, serial, price, coverUrl)
                        );
                        conn.zAdd(nftKey.getBytes(), price.doubleValue(), String.valueOf(nftId).getBytes());
                        conn.hSet(nftMetaKey.getBytes(), String.valueOf(nftId).getBytes(), metaJson.getBytes());
                    } catch (Exception ignored) {}
                }

                // TTL
                conn.expire(nftKey.getBytes(), TTL_SECONDS);
                conn.expire(nftMetaKey.getBytes(), TTL_SECONDS);

                // latest 포인터
                conn.set("lb:nft:max:latest".getBytes(), String.valueOf(bucket).getBytes());
            }

            /* ===== (B) 유저별 Top NFT 랭킹: lb:user:max:* ===== */
            if (topUsers != null) {
                for (Map<String, Object> row : topUsers) {
                    Integer userId = (Integer) row.get("user_id");
                    String userName = (String) row.get("user_name");

                    String profileUrl = s3UrlService.presignedGet(
                            (String) row.get("profile_image_bucket"),
                            (String) row.get("profile_image_key"),
                            Duration.ofMinutes(10)
                    );

                    Integer price = ((Number) row.get("nft_price")).intValue();
                    Integer nftId = (Integer) row.get("nft_id");
                    String serial = (String) row.get("serial_number");

                    String coverUrl = ipfsService.toIpfsUrl(
                            (String) row.get("img_cid"),
                            (String) row.get("img_filename")
                    );

                    try {
                        String metaJson = objectMapper.writeValueAsString(
                                new LeaderboardDtos.UserMeta(
                                        userId, userName, profileUrl, price,
                                        new LeaderboardDtos.UserMeta.MiniTopNft(nftId, serial, coverUrl)
                                )
                        );
                        conn.zAdd(userKey.getBytes(), price.doubleValue(), String.valueOf(userId).getBytes());
                        conn.hSet(userMetaKey.getBytes(), String.valueOf(userId).getBytes(), metaJson.getBytes());
                    } catch (Exception ignored) {}
                }

                // TTL
                conn.expire(userKey.getBytes(), TTL_SECONDS);
                conn.expire(userMetaKey.getBytes(), TTL_SECONDS);

                // latest 포인터
                conn.set("lb:user:max:latest".getBytes(), String.valueOf(bucket).getBytes());
            }

            /* ===== (C) 유저 총 구매액 랭킹: lb:user:buy:max:* ===== */
            if (topUserPurchases != null) {
                for (Map<String, Object> row : topUserPurchases) {
                    Integer userId = (Integer) row.get("user_id");
                    String userName = (String) row.get("user_name");

                    String profileUrl = s3UrlService.presignedGet(
                            (String) row.get("profile_image_bucket"),
                            (String) row.get("profile_image_key"),
                            Duration.ofMinutes(10)
                    );

                    Long total = ((Number) row.get("total_purchase")).longValue();

                    try {
                        String metaJson = objectMapper.writeValueAsString(
                                Map.of(
                                        "userId", userId,
                                        "userName", userName,
                                        "userProfileImageUrl", profileUrl,
                                        "totalPurchaseAmount", total
                                )
                        );
                        conn.zAdd(upKey.getBytes(), total.doubleValue(), String.valueOf(userId).getBytes());
                        conn.hSet(upMetaKey.getBytes(), String.valueOf(userId).getBytes(), metaJson.getBytes());
                    } catch (Exception ignored) {}
                }

                // TTL
                conn.expire(upKey.getBytes(), TTL_SECONDS);
                conn.expire(upMetaKey.getBytes(), TTL_SECONDS);

                // latest 포인터
                conn.set("lb:user:buy:max:latest".getBytes(), String.valueOf(bucket).getBytes());
            }

            return null;
        });
    }

}
