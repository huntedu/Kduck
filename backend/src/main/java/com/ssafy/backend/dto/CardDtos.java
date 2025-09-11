package com.ssafy.backend.dto;

import java.sql.Timestamp;

public final class CardDtos {
    private CardDtos() {}

    public record CreateCardRequest(
            String title,
            String description,
            String authorName,
            Integer authorId,
            Integer price,
            Integer quantity
    ) {}

    public record CardResponse(
            Integer cardId,
            String title,
            String description,
            String authorName,
            Integer authorId,
            Integer price,
            Integer quantity,
            Integer currentQuantity,
            String coverImageUrl,
            String videoUrl,
            Timestamp createdAt
    ) {}

}
