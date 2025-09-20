package com.ssafy.backend.leaderboard;

import java.util.List;

public class LeaderboardDtos {

    public record LeaderboardResponse<T>(
            String asOf,
            int snapshotInterval,
            List<T> items
    ) {}

    public record NftPayload(
            Integer nftId,
            String name,
            String serialNumber,
            Integer price,
            Integer prevPrice,
            Integer priceChange,
            String priceChangeStatus,
            String cardCoverImageUrl
    ) {}

    public record NftItem(
            Integer rank,
            Integer rankChange,
            String rankChangeStatus,
            Integer prevRank,
            NftPayload nft
    ) {}

    public record UserPayload(
            Integer userId,
            String name,
            String profileImageUrl
    ) {}

    public record TopNftPayload(
            Integer nftId,
            String serialNumber,
            Integer price,
            Integer prevPrice,
            Integer priceChange,
            Double priceChangeRate,
            String cardCoverImageUrl
    ) {}

    public record UserItem(
            Integer rank,
            Integer rankChange,
            Integer prevRank,
            UserPayload user,
            TopNftPayload topNft
    ) {}

    public record NftMeta(
            Integer nftId,
            String name,
            String serialNumber,
            Integer price,
            String cardCoverImageUrl
    ) {}

    public record UserMeta(
            Integer userId,
            String name,
            String profileImageUrl,
            Integer price,
            MiniTopNft topNft
    ) {
        public record MiniTopNft(
                Integer nftId,
                String serialNumber,
                String cardCoverImageUrl
        ) {}
    }

    public record UserPurchasePayload(
            Integer userId,
            String userName,
            String userProfileImageUrl,
            Long totalPurchaseAmount
    ) {}

    public record UserPurchaseItem(
            Integer rank,
            Integer rankChange,
            String rankChangeStatus,
            Integer prevRank,
            UserPurchasePayload user
    ) {}
}
