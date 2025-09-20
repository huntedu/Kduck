package com.ssafy.backend.dto;

public class NftDtos {
    private NftDtos() {}

    // 검증용 DTO
    public record Verification(
            Integer id,
            Integer tokenId
    ) {}

    public static record MyPage(
        Integer id,
        Integer tokenId,
        Integer serialNum,
        String title,
        String imgFilename,
        String imgCid,
        Integer quantity,
        String idolName,
        String authorName
) {}
}
