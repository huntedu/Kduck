package com.ssafy.backend.dto;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.List;

public final class CardDtos {
    private CardDtos() {}

    public record CreateCardRequest(
            String title,
            String description,
            String authorName,
            Integer authorId
    ) {}

    public record CardResponse(
            Integer cardId,
            String title,
            String description,
            String authorName,
            Integer authorId,
            Timestamp createdAt,
            String imgUrl,
            String videoUrl
    ) {}

    public record publicCardResponse(
            Integer cardId,
            String title,
            String description,
            String packName,
            String idolName,
            String authorName,
            Integer authorId,
            String imgUrl,
            String videoUrl,
            Integer sellCount,
            Integer revealCount,
            Timestamp createdAt

    ){}

    public record CardDetailResponse(
            Card card,
            List<Transaction> transactions,
            List<Listing> listings
    ) {

        public record Card(
                Integer cardId,
                String title,
                String description,
                String authorName,
                String packName,
                String idolName,
                Integer authorId,
                String imgUrl,
                String videoUrl,
                Timestamp createdAt
        ) {}

        public record Transaction(
                Integer transactionId,
                Integer buyerId,
                String userName,
                String profileImageUrl,
                String nftSerialNumber,
                BigDecimal price,
                Timestamp createdAt
        ) {}

        public record Listing(
                Integer listingId,
                Integer sellerId,
                String userName,
                String profileImageUrl,
                String nftSerialNumber,
                Timestamp startsAt,
                Timestamp endsAt,
                Long price,
                Timestamp createdAt
        ) {}
    }
}
