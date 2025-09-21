package com.ssafy.backend.controller;

import com.ssafy.backend.dto.WishlistDtos;
import com.ssafy.backend.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    /**
     * 위시 등록
     */
    @PostMapping
    public ResponseEntity<String> create(@RequestBody WishlistDtos.CreateRequest req) {
        var result = wishlistService.add(req);
        return switch (result) {
            case ADDED -> ResponseEntity.ok("위시에 등록되었습니다.");
            case ALREADY_EXISTS -> ResponseEntity.ok("이미 위시에 있습니다.");
            default -> ResponseEntity.internalServerError().body("처리 중 오류가 발생했습니다.");
        };
    }

    /**
     * 위시 삭제
     */
    @DeleteMapping
    public ResponseEntity<String> delete(@RequestBody WishlistDtos.DeleteRequest req) {
        var result = wishlistService.remove(req);
        return switch (result) {
            case DELETED -> ResponseEntity.ok("위시에서 삭제되었습니다.");
            case NOT_EXIST -> ResponseEntity.ok("이미 위시에 없습니다.");
            default -> ResponseEntity.internalServerError().body("처리 중 오류가 발생했습니다.");
        };
    }

    /**
     * 프로필 위시리스트 조회
     * GET /v1/wishlists/profiles/{userId}
     */
    @GetMapping("/profiles/{userId}")
    public ResponseEntity<WishlistDtos.ProfileListResponse> profileWishlist(
            @PathVariable("userId") Integer userId
    ) {
        return ResponseEntity.ok(wishlistService.getProfileWishlist(userId));
    }

    /**
     * 카드 상세: 위시 카운트 + 내가 위시했는지 여부
     * GET /v1/wishlists/cards/{cardId}?meUserId=123
     */
    @GetMapping("/cards/{cardId}")
    public ResponseEntity<WishlistDtos.CardWishCountResponse> cardWishCount(
            @PathVariable("cardId") Integer cardId,
            @RequestParam(name = "meUserId",required = false) Integer meUserId
    ) {
        return ResponseEntity.ok(wishlistService.getCardWishCount(cardId, meUserId));
    }
}

