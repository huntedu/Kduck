package com.ssafy.backend.controller;

import com.ssafy.backend.dto.PackOrderDtos.BuyRevealResponse;
import com.ssafy.backend.dto.PackPurchaseDtos.BuyRevealRequest;
import com.ssafy.backend.service.PackBuyRevealService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.lang.reflect.Method;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api/packs")
@RequiredArgsConstructor
@Validated
public class PackOpenController {
    private final PackBuyRevealService packBuyRevealService;

    @PostMapping("/{packId}/open")
    public ResponseEntity<BuyRevealResponse> buyAndReveal(
            @PathVariable Long packId,
            JwtAuthenticationToken authentication,
            @Valid @RequestBody BuyRevealRequest request
    ) {
        Long userId = extractUserId(authentication);
        BuyRevealResponse resp = packBuyRevealService.buyAndReveal(userId, packId, request);
        return ResponseEntity.ok(resp);
    }

    // ---------- helpers ----------

    private Long extractUserId(JwtAuthenticationToken authentication) {
        Map<String, Object> claims = authentication.getToken().getClaims();

        Object raw = firstNonNull(
                claims.get("user_id"),
                claims.get("userId"),
                claims.get("uid"),
                claims.get("id"),
                claims.get("sub") // 문자열인 경우가 많음
        );
        if (raw == null) {
            throw new IllegalStateException("AUTH_USER_ID_NOT_FOUND_IN_JWT");
        }
        return toLong(raw);
    }

    private Object firstNonNull(Object... vals) {
        for (Object v : vals) if (v != null) return v;
        return null;
    }

    private Long toLong(Object v) {
        if (v instanceof Long l) return l;
        if (v instanceof Integer i) return i.longValue();
        if (v instanceof Number n) return n.longValue();
        return Long.valueOf(Objects.toString(v));
    }

}
