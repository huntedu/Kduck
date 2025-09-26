package com.ssafy.backend.dto;

import java.sql.Timestamp;

public class ListingDtos {

    public record ListingCreateRequest(
            Long sellerId,
            Long nftId,
            Long price,
            Timestamp expiresAt  // durationHours 없으면 이 값 사용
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
            Timestamp createdAt,
            Timestamp expiresAt
    ) {}

    public record ListingDetailRequest(
            Integer listingId,
            Integer sellerId,
            String userName,
            String profileImageUrl,
            String nftSerialNumber,
            Timestamp startsAt,
            Timestamp endsAt,
            Integer price
    ){}

}
