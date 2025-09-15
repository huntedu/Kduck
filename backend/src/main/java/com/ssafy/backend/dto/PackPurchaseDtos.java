package com.ssafy.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

/**
 * 팩 구매+리빌 요청 DTO 모음
 * 사용: PackPurchaseDtos.BuyRevealRequest
 */
public final class PackPurchaseDtos {

    private PackPurchaseDtos() {}

    /** 한 번의 API로 구매+리빌(+민팅)까지 진행할 때의 요청 페이로드 */
    public static record BuyRevealRequest(
            @Positive int quantity,
            @NotBlank String idempotencyKey
    ) {}
}
