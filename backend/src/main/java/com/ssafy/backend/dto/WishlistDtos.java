package com.ssafy.backend.dto;

public class WishlistDtos {

    /** 위시리스트 등록 요청 */
    public record CreateRequest(
            Integer userId,
            Integer cardId
    ) {}

    /** 위시리스트 삭제 요청 */
    public record DeleteRequest(
            Integer userId,
            Integer cardId
    ) {}

    /** 프로필에서 위시리스트 항목 조회 */
    public record ProfileItem(
            Integer cardId,
            String cardTitle,
            String artistName,
            String provider,
            String imgUrl,
            String videoUrl
    ) {}

    /** 프로필 위시리스트 전체 조회 */
    public record ProfileListResponse(
            Integer profileUserId,
            int total,
            java.util.List<ProfileItem> items
    ) {}

    /** 카드 상세에서 위시 카운트 조회 */
    public record CardWishCountResponse(
            Integer cardId,
            long wishCount,
            boolean wishedByMe
    ) {}
}
