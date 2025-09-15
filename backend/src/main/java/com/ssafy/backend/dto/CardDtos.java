package com.ssafy.backend.dto;

import java.sql.Timestamp;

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
            String coverImageUrl,
            String videoUrl,
            Timestamp createdAt
    ) {}

}
