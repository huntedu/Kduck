package com.ssafy.backend.dto;

import java.sql.Timestamp;
import java.util.List;

public class PackDtos {
    private PackDtos(){}
    public record CreatePackRequest(
            Integer price,
            Integer slots,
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
        ) {}
    }

    public record PackResponse(
            Integer packId,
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
        ) {}
    }
}
