package com.ssafy.backend.dto;

import java.time.LocalDateTime;

public class ListingDtos {

    public record CreateRequest(
            Long sellerId,
            Long nftId,
            Long price,
            LocalDateTime expiresAt  // durationHours 없으면 이 값 사용
    ) {}

    public record CancelRequest(
            Long sellerId
    ) {}

    public record PurchaseRequest(
            Long buyerId
    ) {}

    public record ListingView(
            Long id,
            Long price,
            String status,
            Long sellerId,
            Long nftId,
            LocalDateTime createdAt,
            LocalDateTime expiresAt
    ) {}
}
