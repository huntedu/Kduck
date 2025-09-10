package com.ssafy.backend.dto;

import java.sql.Timestamp;
import java.util.List;

public class PackDtos {
    private PackDtos() {
    }

    public record CreatePackRequest(
            Integer price,
            String name,
            String description,
            String coverImageUrl,
            Timestamp startsAt,
            Timestamp endsAt,
            Integer perWalletLimit,
            Integer providerId,
            List<CompositionItem> composition
    ) {
        public record CompositionItem(
                Integer cardId,
                Integer quantity,
                Integer probability
        ) {
        }
    }

    public record PackResponse(
            Integer packId,
            String name,
            Integer price,
            Integer slots,
            String description,
            String coverImageUrl,
            Timestamp startsAt,
            Timestamp endsAt,
            Integer perWalletLimit,
            Integer providerId,
            Timestamp createdAt,
            List<PackCompositionItem> composition
    ) {
        public record PackCompositionItem(
                Integer packCompositionId,
                Integer cardId,
                Integer quantity,
                Integer currentQuantity,
                Integer probability
        ) {
        }
    }

    public record PackListResponse(List<Item> packs) {
        public record Item(
                Integer packId,
                String name,
                String providerName,
                Integer price,
                Timestamp startsAt,
                Timestamp endsAt,
                Integer remainingSlots,
                Integer totalSlots,
                String coverImageUrl
        ) {
        }
    }

    public record PackDetailResponse(
            PackHeader pack,
            List<CompositionItem> composition,
            Orders orders
    ) {
        public record PackHeader(
                Integer packId,
                String name,
                String description,
                String providerName,
                Integer purchaseLimit,
                Integer price,
                Timestamp startsAt,
                Timestamp endsAt,
                Integer remainingSlots,
                Integer totalSlots,
                String coverImageUrl
        ) {
        }

        public record CompositionItem(
                Integer cardId,
                String cardTitle,
                String artistName,
                String cardCoverImageUrl,
                Integer quantity,
                Integer currentQuantity
        ) {
        }

        public record Orders(List<OrderItem> items) {
            public record OrderItem(
                    Integer orderId,
                    Integer buyerId,
                    String buyerName,
                    String buyerProfileImageUrl,
                    String nftSerialNumber,
                    Timestamp purchasedAt
            ) {
            }
        }
    }
}
