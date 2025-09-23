package com.ssafy.backend.leaderboard;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
@ConditionalOnProperty(name = "redis.enabled", havingValue = "true")
public class LeaderboardQueryService {

    private final StringRedisTemplate redis;
    private final ObjectMapper objectMapper;
    private final LeaderboardSnapshotJob snapshotJob;

    private static final int INTERVAL_SECONDS = 600; // 10분

    public LeaderboardDtos.LeaderboardResponse<LeaderboardDtos.NftItem> getNftMax(int limit) {
        String latestStr = redis.opsForValue().get("lb:nft:max:latest");
        if (latestStr == null) {
            log.warn("no latest bucket for nft; triggering on-demand snapshot");
            snapshotJob.snapshotOnce();
            latestStr = redis.opsForValue().get("lb:nft:max:latest");
            if (latestStr == null) {
                return new LeaderboardDtos.LeaderboardResponse<>(Instant.now().toString(), INTERVAL_SECONDS, List.of());
            }
        }
        long latest = Long.parseLong(latestStr);
        long prev = latest - INTERVAL_SECONDS * 1000L;

        String ck = "lb:nft:max:" + latest;
        String cm = ck + ":meta";
        String pk = "lb:nft:max:" + prev;

        Set<ZSetOperations.TypedTuple<String>> cur =
                redis.opsForZSet().reverseRangeWithScores(ck, 0, limit - 1);

        List<LeaderboardDtos.NftItem> items = new ArrayList<>();
        int rank = 0;

        if (cur != null) {
            for (ZSetOperations.TypedTuple<String> t : cur) {
                rank++;
                String nftIdStr = t.getValue();
                if (nftIdStr == null || t.getScore() == null) continue;

                int price = t.getScore().intValue();

                Object metaRaw = redis.opsForHash().get(cm, nftIdStr);
                if (metaRaw == null) continue;

                LeaderboardDtos.NftMeta meta;
                try {
                    meta = objectMapper.readValue(metaRaw.toString(), LeaderboardDtos.NftMeta.class);
                } catch (Exception e) {
                    continue;
                }

                Long prevRank0 = redis.opsForZSet().reverseRank(pk, nftIdStr);
                Integer prevRank = (prevRank0 == null) ? null : prevRank0.intValue() + 1;

                Double prevScore = redis.opsForZSet().score(pk, nftIdStr);
                Integer prevPrice = (prevScore == null) ? null : prevScore.intValue();

                // 가격 변동
                Integer priceChange = (prevPrice == null) ? null : (price - prevPrice);
                String priceChangeStatus = toStatus(priceChange);

                // 순위 변동: 이전순위 - 현재순위 (양수면 올라감)
                Integer rankChange = (prevRank == null) ? null : (prevRank - rank);
                String rankChangeStatus = toStatus(rankChange);

                LeaderboardDtos.NftPayload payload = new LeaderboardDtos.NftPayload(
                        meta.nftId(),
                        meta.cardId(),
                        meta.name(),
                        meta.serialNumber(),
                        price,
                        prevPrice,
                        priceChange,
                        priceChangeStatus,        // ← 상태 문자열 포함
                        meta.cardCoverImageUrl()
                );

                items.add(new LeaderboardDtos.NftItem(
                        rank,
                        rankChange,
                        rankChangeStatus,          // ← 상태 문자열 포함
                        prevRank,
                        payload
                ));
            }
        }

        return new LeaderboardDtos.LeaderboardResponse<>(
                Instant.ofEpochMilli(latest).toString(),
                INTERVAL_SECONDS,
                items
        );
    }
    private String toStatus(Integer diff) {
        if (diff == null) return "SAME";
        if (diff > 0) return "UP";
        if (diff < 0) return "DOWN";
        return "SAME";
    }

    public LeaderboardDtos.LeaderboardResponse<LeaderboardDtos.UserItem> getUserMax(int limit) {
        String latestStr = redis.opsForValue().get("lb:user:max:latest");
        if (latestStr == null) return new LeaderboardDtos.LeaderboardResponse<>(null, INTERVAL_SECONDS, List.of());
        long latest = Long.parseLong(latestStr);
        long prev = latest - INTERVAL_SECONDS * 1000L;

        String ck = "lb:user:max:" + latest, cm = ck + ":meta";
        String pk = "lb:user:max:" + prev;

        Set<ZSetOperations.TypedTuple<String>> cur =
                redis.opsForZSet().reverseRangeWithScores(ck, 0, limit - 1);

        List<LeaderboardDtos.UserItem> items = new ArrayList<>();
        int rank = 0;
        if (cur != null) {
            for (var t : cur) {
                rank++;
                String userId = t.getValue();
                int price = t.getScore().intValue();

                String metaJson = (String) redis.opsForHash().get(cm, userId);
                if (metaJson == null) continue;

                LeaderboardDtos.UserMeta m;
                try { m = objectMapper.readValue(metaJson, LeaderboardDtos.UserMeta.class); }
                catch (Exception e) { continue; }

                Long prevRank0 = redis.opsForZSet().reverseRank(pk, userId);
                Integer prevRank = (prevRank0 == null) ? null : prevRank0.intValue() + 1;

                Double prevScore = redis.opsForZSet().score(pk, userId);
                Integer prevPrice = (prevScore == null) ? null : prevScore.intValue();

                Integer priceChange = (prevPrice == null) ? null : price - prevPrice;
                Double priceChangeRate = (prevPrice == null || prevPrice == 0) ? null :
                        (price - prevPrice) / (double) prevPrice;
                Integer rankChange = (prevRank == null) ? null : (prevRank - rank);

                LeaderboardDtos.UserPayload userPayload = new LeaderboardDtos.UserPayload(
                        m.userId(), m.name(), m.profileImageUrl()
                );
                LeaderboardDtos.TopNftPayload topNftPayload = new LeaderboardDtos.TopNftPayload(
                        m.topNft().nftId(), m.topNft().serialNumber(),
                        price, prevPrice, priceChange, priceChangeRate,
                        m.topNft().cardCoverImageUrl()
                );

                items.add(new LeaderboardDtos.UserItem(rank, rankChange, prevRank, userPayload, topNftPayload));
            }
        }

        return new LeaderboardDtos.LeaderboardResponse<>(Instant.ofEpochMilli(latest).toString(), INTERVAL_SECONDS, items);
    }

    public LeaderboardDtos.LeaderboardResponse<LeaderboardDtos.UserPurchaseItem> getUserPurchaseMax(int limit) {
        String latestStr = redis.opsForValue().get("lb:user:buy:max:latest");
        if (latestStr == null) {
            snapshotJob.snapshotOnce();
            latestStr = redis.opsForValue().get("lb:user:buy:max:latest");
            if (latestStr == null) {
                return new LeaderboardDtos.LeaderboardResponse<>(java.time.Instant.now().toString(), INTERVAL_SECONDS, List.of());
            }
        }
        long latest = Long.parseLong(latestStr);
        long prev = latest - INTERVAL_SECONDS * 1000L;

        String ck = "lb:user:buy:max:" + latest;
        String cm = ck + ":meta";
        String pk = "lb:user:buy:max:" + prev;

        Set<org.springframework.data.redis.core.ZSetOperations.TypedTuple<String>> cur =
                redis.opsForZSet().reverseRangeWithScores(ck, 0, limit - 1);

        java.util.List<LeaderboardDtos.UserPurchaseItem> items = new java.util.ArrayList<>();
        int rank = 0;

        if (cur != null) {
            for (org.springframework.data.redis.core.ZSetOperations.TypedTuple<String> t : cur) {
                if (t.getValue() == null || t.getScore() == null) continue;
                rank++;

                String userIdStr = t.getValue();
                Long prevRank0 = redis.opsForZSet().reverseRank(pk, userIdStr);
                Integer prevRank = (prevRank0 == null) ? null : prevRank0.intValue() + 1;

                Object metaRaw = redis.opsForHash().get(cm, userIdStr);
                if (metaRaw == null) continue;

                LeaderboardDtos.UserPurchasePayload payload;
                try {
                    // meta는 Map JSON이므로 직접 매핑
                    com.fasterxml.jackson.databind.JsonNode node = objectMapper.readTree(metaRaw.toString());
                    Integer userId = node.path("userId").isInt() ? node.get("userId").asInt() : Integer.valueOf(userIdStr);
                    String userName = node.path("userName").asText(null);
                    String profileUrl = node.path("userProfileImageUrl").asText(null);
                    Long total = node.path("totalPurchaseAmount").asLong(0L);

                    payload = new LeaderboardDtos.UserPurchasePayload(
                            userId, userName, profileUrl, total
                    );
                } catch (Exception e) {
                    continue;
                }

                Integer rankChange = (prevRank == null) ? null : (prevRank - rank);
                String rankChangeStatus = toStatus(rankChange);

                items.add(new LeaderboardDtos.UserPurchaseItem(
                        rank,
                        rankChange,
                        rankChangeStatus,
                        prevRank,
                        payload
                ));
            }
        }

        return new LeaderboardDtos.LeaderboardResponse<>(
                java.time.Instant.ofEpochMilli(latest).toString(),
                INTERVAL_SECONDS,
                items
        );
    }
    public LeaderboardDtos.LeaderboardResponse<LeaderboardDtos.IdolSumItem> getIdolSumMax(int limit) {
        final int interval = INTERVAL_SECONDS;
        String latestStr = redis.opsForValue().get("lb:idol:sum:latest");
        if (latestStr == null) {
            snapshotJob.snapshotOnce();
            latestStr = redis.opsForValue().get("lb:idol:sum:latest");
            if (latestStr == null) {
                return new LeaderboardDtos.LeaderboardResponse<>(java.time.Instant.now().toString(), interval, java.util.List.of());
            }
        }
        long latest = Long.parseLong(latestStr);
        long prev   = latest - interval * 1000L;

        String ck = "lb:idol:sum:" + latest, cm = ck + ":meta";
        String pk = "lb:idol:sum:" + prev;

        java.util.Set<org.springframework.data.redis.core.ZSetOperations.TypedTuple<String>> cur =
                redis.opsForZSet().reverseRangeWithScores(ck, 0, limit - 1);

        java.util.List<LeaderboardDtos.IdolSumItem> items = new java.util.ArrayList<>();
        int rank = 0;
        if (cur != null) {
            for (org.springframework.data.redis.core.ZSetOperations.TypedTuple<String> t : cur) {
                if (t.getValue() == null || t.getScore() == null) continue;
                rank++;

                String idolIdStr = t.getValue();
                Long prevRank0 = redis.opsForZSet().reverseRank(pk, idolIdStr);
                Integer prevRank = (prevRank0 == null) ? null : prevRank0.intValue() + 1;

                Object metaRaw = redis.opsForHash().get(cm, idolIdStr);
                if (metaRaw == null) continue;

                com.fasterxml.jackson.databind.JsonNode m;
                try { m = objectMapper.readTree(metaRaw.toString()); } catch (Exception e) { continue; }

                LeaderboardDtos.IdolSumPayload payload = new LeaderboardDtos.IdolSumPayload(
                        m.path("idolId").asInt(),
                        m.path("idolName").asText(null),
                        m.path("groupId").asInt(),
                        m.path("groupName").asText(null),
                        m.path("idolImageUrl").asText(null),
                        m.path("totalPrice").asLong(0)
                );

                Integer rankChange = (prevRank == null) ? null : (prevRank - rank);
                String rankChangeStatus = toStatus(rankChange);

                items.add(new LeaderboardDtos.IdolSumItem(rank, rankChange, rankChangeStatus, prevRank, payload));
            }
        }
        return new LeaderboardDtos.LeaderboardResponse<>(
                java.time.Instant.ofEpochMilli(latest).toString(), interval, items
        );
    }

    public LeaderboardDtos.LeaderboardResponse<LeaderboardDtos.GroupSumItem> getGroupSumMax(int limit) {
        final int interval = INTERVAL_SECONDS;
        String latestStr = redis.opsForValue().get("lb:group:sum:latest");
        if (latestStr == null) {
            snapshotJob.snapshotOnce();
            latestStr = redis.opsForValue().get("lb:group:sum:latest");
            if (latestStr == null) {
                return new LeaderboardDtos.LeaderboardResponse<>(java.time.Instant.now().toString(), interval, java.util.List.of());
            }
        }
        long latest = Long.parseLong(latestStr);
        long prev   = latest - interval * 1000L;

        String ck = "lb:group:sum:" + latest, cm = ck + ":meta";
        String pk = "lb:group:sum:" + prev;

        java.util.Set<org.springframework.data.redis.core.ZSetOperations.TypedTuple<String>> cur =
                redis.opsForZSet().reverseRangeWithScores(ck, 0, limit - 1);

        java.util.List<LeaderboardDtos.GroupSumItem> items = new java.util.ArrayList<>();
        int rank = 0;
        if (cur != null) {
            for (org.springframework.data.redis.core.ZSetOperations.TypedTuple<String> t : cur) {
                if (t.getValue() == null || t.getScore() == null) continue;
                rank++;

                String groupIdStr = t.getValue();
                Long prevRank0 = redis.opsForZSet().reverseRank(pk, groupIdStr);
                Integer prevRank = (prevRank0 == null) ? null : prevRank0.intValue() + 1;

                Object metaRaw = redis.opsForHash().get(cm, groupIdStr);
                if (metaRaw == null) continue;

                com.fasterxml.jackson.databind.JsonNode m;
                try { m = objectMapper.readTree(metaRaw.toString()); } catch (Exception e) { continue; }

                LeaderboardDtos.GroupSumPayload payload = new LeaderboardDtos.GroupSumPayload(
                        m.path("groupId").asInt(),
                        m.path("groupName").asText(null),
                        m.path("groupImageUrl").asText(null),
                        m.path("totalPrice").asLong(0)
                );

                Integer rankChange = (prevRank == null) ? null : (prevRank - rank);
                String rankChangeStatus = toStatus(rankChange);

                items.add(new LeaderboardDtos.GroupSumItem(rank, rankChange, rankChangeStatus, prevRank, payload));
            }
        }
        return new LeaderboardDtos.LeaderboardResponse<>(
                java.time.Instant.ofEpochMilli(latest).toString(), interval, items
        );
    }
}
