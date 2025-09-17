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
            String imgCid,
            String videoCid,
        //     String coverImageUrl,
        //     String videoUrl,
            Timestamp createdAt,
            String imgUrl,
            String videoUrl
    ) {}

}
