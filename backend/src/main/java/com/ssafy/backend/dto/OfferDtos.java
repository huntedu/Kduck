package com.ssafy.backend.dto;

import com.ssafy.backend.enums.OfferStatus;

import java.math.BigDecimal;
import java.sql.Timestamp;

public class OfferDtos {
    public record CreateNftOfferRequest(
            BigDecimal price,
            Integer nftId,
            Integer userId,
            Integer duration
    ){}

    public record CreateCardOfferRequest(
            BigDecimal price,
            Integer cardId,
            Integer userId,
            Integer duration
    ){}

    public record OfferResponse(
            Integer id,
            String type,
            BigDecimal price,
            OfferStatus status,
            Timestamp createdAt,
            Timestamp updatedAt,
            Timestamp rejectedAt,
            Timestamp canceledAt,
            Timestamp expiredAt,
            Integer sellerId,
            Integer buyerId,
            Long nftId,
            Long cardId
    ) {}

    public record OfferTradeResponse(
            Integer offerId,
            String cardTitle,
            String imgUrl,
            Integer serialNumber,
            String userName,
            BigDecimal price,
            OfferStatus status,
            Timestamp createdAt,
            Timestamp expiredAt
    ){}
}
