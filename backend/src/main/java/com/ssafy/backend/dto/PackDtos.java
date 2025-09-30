package com.ssafy.backend.dto;

import com.ssafy.backend.enums.PackStatus;

import java.sql.Timestamp;
import java.util.List;

public class PackDtos {
    private PackDtos() {}

    public record ImageRef(String bucket, String key, String url) {}

    public record CreatePackRequest(
            Integer price,
            String title,
            String description,
            Integer quantity,
            Timestamp startsAt,
            Timestamp endsAt,
            Integer perWalletLimit,
            Integer perPackLimit,
            Integer providerId,
            List<CompositionItem> composition
    ) {
        public record CompositionItem(Integer cardId) {}
    }

    public record PackResponse(
            Integer packId,
            String title,
            Integer price,
            Integer slots,
            Integer currentQuantity,
            Integer quantity,
            String description,
            String coverImageUrl,
            PackStatus status,
            Timestamp startsAt,
            Timestamp endsAt,
            Integer perWalletLimit,
            Integer perPackLimit,
            Integer providerId,
            Timestamp createdAt,
            List<CardItem> composition
    ) {
        public record CardItem(Integer cardId, Integer quantity, Integer currentQuantity) {}
    }

    public record PackListResponse(List<Item> packs) {
        public record Item(
                Integer packId,
                String title,
                String providerName,
                Integer price,
                Timestamp startsAt,
                Timestamp endsAt,
                Integer currentQuantity,
                Integer quantity,
                Integer perWalletLimit,
                Integer perPackLimit,
                String coverImageUrl,
                PackStatus status
        ) {}
    }

    public record PackDetailResponse(
            PackHeader pack, List<CompositionItem> composition, Orders orders
    ) {
        public record PackHeader(
                Integer packId, String title, String description, String providerName,
                Integer userLimit, Integer orderLimit, Integer price, Timestamp startsAt, Timestamp endsAt,
                Integer currentQuantity, Integer quantity,
                String coverImageUrl, PackStatus status
        ) {}
        public record CompositionItem(
                Integer cardId, String cardTitle, String artistName, String cardCoverImageUrl,
                Integer quantity, Integer currentQuantity
        ) {}
        public record Orders(List<OrderItem> items) {
            public record OrderItem(
                    Integer orderId, Integer buyerId, String buyerName, String buyerProfileImageUrl,
                    List<String> nftSerialNumber, Timestamp purchasedAt
            ) {}
        }
    }

    public record PackOpenResponse(
            Long packOrderId,
            Long packRevealId,
            String contractAddress,
            long chainId,
            java.util.List<Item> items
    ) {
        public record Item(
                Long revealItemId,
                Long cardId,
                String cardTitle,
                Boolean success,
                String errorMessage,
                String tokenId,
                String transactionHash
        ) {}
    }
}


