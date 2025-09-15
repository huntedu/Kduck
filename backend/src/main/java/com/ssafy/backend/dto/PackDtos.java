package com.ssafy.backend.dto;

import com.ssafy.backend.enums.PackStatus;

import java.sql.Timestamp;
import java.util.List;

public class PackDtos {
    private PackDtos() {
    }
    public record ImageRef(String bucket, String key, String url) {}

    public record CreatePackRequest(
            Integer price,
            String name,
            String description,
            Timestamp startsAt,
            Timestamp endsAt,
            Integer perWalletLimit,
            Integer providerId,
            List<CompositionItem> composition
    ) {
        public record CompositionItem(Integer cardId, Integer quantity, Integer probability) {}
    }

    public record PackResponse(
            Integer packId, String name, Integer price, Integer slots, String description,
            String coverImageUrl,
            PackStatus status,
            Timestamp startsAt, Timestamp endsAt, Integer perWalletLimit, Integer providerId,
            Timestamp createdAt, List<PackCompositionItem> composition
    ) {
        public record PackCompositionItem(Integer packCompositionId, Integer cardId, Integer quantity, Integer currentQuantity, Integer probability) {}
    }

    public record PackListResponse(List<Item> packs) {
        public record Item(
                Integer packId, String name, String providerName, Integer price,
                Timestamp startsAt, Timestamp endsAt, Integer remainingSlots, Integer totalSlots,
                String coverImageUrl, PackStatus status
        ) {}
    }

    public record PackDetailResponse(PackHeader pack, List<CompositionItem> composition, Orders orders) {
        public record PackHeader(
                Integer packId, String name, String description, String providerName,
                Integer purchaseLimit, Integer price, Timestamp startsAt, Timestamp endsAt,
                Integer remainingSlots, Integer totalSlots,
                String coverImageUrl, PackStatus status
        ) {}
        public record CompositionItem(Integer cardId, String cardTitle, String artistName, String cardCoverImageUrl, Integer quantity, Integer currentQuantity) {}
        public record Orders(List<OrderItem> items) {
            public record OrderItem(Integer orderId, Integer buyerId, String buyerName, String buyerProfileImageUrl, String nftSerialNumber, Timestamp purchasedAt) {}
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


