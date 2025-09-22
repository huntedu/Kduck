package com.ssafy.backend.dto;

public final class NftDtos {

    public record Verification(
            Long id,
            String tokenId
    ) {}

    public record MyPage(
        Long id,
        String tokenId,
        Integer serialNum,
        String title,
        String imgFilename,
        String imgCid,
        Integer quantity,
        String idolName,
        String authorName
    ) {}

    public record NftOwnerResponse(
            Long nftId,
            Long cardId,
            Integer serialNum,
            Integer ownerId,
            String ownerName,
            String ownerImageUrl
    ) {}
}
