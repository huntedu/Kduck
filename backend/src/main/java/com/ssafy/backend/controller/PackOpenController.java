package com.ssafy.backend.controller;

import com.ssafy.backend.dto.PackOrderDtos.BuyRevealResponse;
import com.ssafy.backend.dto.PackPurchaseDtos.BuyRevealRequest;
import com.ssafy.backend.service.PackBuyRevealService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@Tag(name = "PackOpen", description = "팩 생성/조회/오픈")
@RestController
@RequestMapping("/pack")
@RequiredArgsConstructor
@Validated
public class PackOpenController {

    private final PackBuyRevealService packBuyRevealService;

    /**
     * JWT 없이 테스트용 엔드포인트
     * 예: POST /test/packs/10/buy-and-reveal?userId=123
     * Body: { "quantity": 1, "idempotencyKey": "some-uuid" }
     */
    @Operation(
            summary = "팩 구매 & 오픈",
            description = "테스트용: JWT 없이 `userId` 쿼리 파라미터 사용. 멱등키는 `BuyRevealRequest.idempotencyKey`로 전달."
    )
    @PostMapping("/{packId}/open")
    public ResponseEntity<BuyRevealResponse> buyAndReveal(
            @PathVariable("packId") Integer packId,
            @RequestParam("userId") Integer userId,                 // 🔹 JWT 대신 쿼리파라미터로 유저ID
            @Valid @RequestBody BuyRevealRequest request
    ) {
        BuyRevealResponse resp = packBuyRevealService.buyAndReveal(userId, packId, request);
        return ResponseEntity.ok(resp);
    }

    /**
     * (선택) 멱등키가 필요하면 간단 생성용 엔드포인트
     * 예: GET /test/packs/idempotency-key
     */
    @Operation(summary = "멱등키 생성(간단)", description = "클라이언트에서 idempotency key가 필요할 때 사용")
    @GetMapping("/idempotency-key")
    public ResponseEntity<String> newIdempotencyKey() {
        return ResponseEntity.ok(java.util.UUID.randomUUID().toString());
    }
}
