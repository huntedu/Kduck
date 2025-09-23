package com.ssafy.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 팩 주문/리빌 통합 응답 DTO
 * 사용: PackOrderDtos.BuyRevealResponse
 *
 * - 서비스에서 구매 → 리빌 → 민팅까지 끝낸 뒤 반환
 * - 금액은 BigDecimal 사용(소수 정밀도 보장)
 */
public final class PackOrderDtos {

    private PackOrderDtos() {}

    /** 구매 정보 + 리빌 결과(뽑힌 카드 3N장) */
    public static record BuyRevealResponse(
//            Long orderId,
            Long packId,
            int buyerId,
            int quantity,
            Integer unitPrice,
            Integer totalPrice,
//            LocalDateTime orderedAt,
            LocalDateTime openedAt,
            List<RevealedCard> items
    ) {
        /** 리빌 결과 한 장 */
        public static record RevealedCard(
                Long cardId,
                Long nftId,
                Integer serialNum,     // ✅ 추가: NFT 시리얼번호
                String cardName,       // ✅ 추가: 카드 이름
                String imageUrl,       // ✅ 추가: 이미지 ipfs://...
                String videoUrl
        ) {}
    }

    public record PackRemainingCountResponse(
            Integer packId,
            Integer userId,
            Integer perWalletLimit,
            Integer purchasedCount,
            Integer remainingCount
    ) {}
}

