package com.ssafy.backend.controller;

import com.ssafy.backend.dto.OfferDtos;
import com.ssafy.backend.security.UserPrincipal;
import com.ssafy.backend.service.OfferService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.nio.file.AccessDeniedException;
import java.util.List;
import java.util.Map;

@Tag(name = "Offer", description = "오퍼 생성/조회/수락/거절/취소")
@RestController
@RequestMapping("/offer")
@RequiredArgsConstructor
public class OfferController {
    private final OfferService offerService;

    private record ErrorResponse(String code, String message, int status) {}

    private ResponseEntity<ErrorResponse> error(String code, String message, HttpStatus status) {
        return ResponseEntity.status(status)
                .body(new ErrorResponse(code, message, status.value()));
    }

    private ResponseEntity<ErrorResponse> mapIllegalArg(IllegalArgumentException e) {
        String msg = e.getMessage() != null ? e.getMessage() : "";
        String lower = msg.toLowerCase();

        if (lower.equals("insufficient balance")) {
            return error("INSUFFICIENT_BALANCE", msg, HttpStatus.BAD_REQUEST);
        }
        if (lower.equals("price must be > 0")) {
            return error("INVALID_PRICE", msg, HttpStatus.BAD_REQUEST); // 필요시 422로 변경 가능
        }
        if (lower.equals("existing pending offer for this card")) {
            return error("OFFER_ALREADY_EXISTS", msg, HttpStatus.CONFLICT);
        }

        if (lower.equals("buyer not found")) {
            return error("USER_NOT_FOUND", msg, HttpStatus.NOT_FOUND);
        }
        if (lower.equals("nft not found")) {
            return error("NFT_NOT_FOUND", msg, HttpStatus.NOT_FOUND);
        }
        if (lower.equals("card not found")) {
            return error("CARD_NOT_FOUND", msg, HttpStatus.NOT_FOUND);
        }
        if (lower.equals("wallet not found")) {
            return error("WALLET_NOT_FOUND", msg, HttpStatus.NOT_FOUND);
        }
        if (lower.equals("wallet has no balance")) {
            return error("WALLET_NO_BALANCE", msg, HttpStatus.BAD_REQUEST);
        }
        if (lower.equals("cannot offer to your own nft")) {
            return error("CANNOT_OFFER_OWN_NFT", msg, HttpStatus.BAD_REQUEST);
        }
        if (lower.equals("offer not found")) {
            return error("OFFER_NOT_FOUND", msg, HttpStatus.NOT_FOUND);
        }
        if (lower.equals("offer is not pending")) {
            return error("OFFER_NOT_PENDING", msg, HttpStatus.CONFLICT);
        }
        if (lower.equals("offer expired")) {
            return error("OFFER_EXPIRED", msg, HttpStatus.GONE);
        }
        if (lower.equals("seller no longer owns this nft")) {
            return error("SELLER_NOT_OWNER", msg, HttpStatus.CONFLICT);
        }
        if (lower.equals("another offer in this batch already accepted")) {
            return error("BATCH_ALREADY_ACCEPTED", msg, HttpStatus.CONFLICT);
        }
        if (lower.equals("wallet address missing")) {
            return error("WALLET_ADDRESS_MISSING", msg, HttpStatus.BAD_REQUEST);
        }
        if (lower.equals("invalid tokenid format")) {
            return error("INVALID_TOKEN_ID", msg, HttpStatus.BAD_REQUEST);
        }

        return error("INTERNAL_SERVER_ERROR", "서버 오류가 발생했습니다", HttpStatus.INTERNAL_SERVER_ERROR);
    }

    @Operation(summary = "NFT 대상 오퍼 생성")
    @PostMapping("/nft")
    private ResponseEntity<?> createNftOffer(@RequestBody OfferDtos.CreateNftOfferRequest request){
        try{
            OfferDtos.OfferResponse created = offerService.createNftOffer(request);
            return ResponseEntity.ok(created);
        } catch (IllegalArgumentException e) {
            return mapIllegalArg(e);
        } catch (Exception e) {
            return error("INTERNAL_SERVER_ERROR", "서버 오류가 발생했습니다", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Operation(summary = "카드 전체 오퍼 생성", description = "카드에 속한 여러 NFT에 일괄 오퍼")
    @PostMapping("/card")
    private ResponseEntity<?> createCardOffer(@RequestBody OfferDtos.CreateCardOfferRequest request){
        try{
            List<OfferDtos.OfferResponse> created = offerService.createCardOffer(request);
            return ResponseEntity.ok(created);
        } catch (IllegalArgumentException e) {
            return mapIllegalArg(e);
        } catch (Exception e){
            return error("INTERNAL_SERVER_ERROR", "서버 오류가 발생했습니다", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Operation(summary = "수신한 오퍼 목록 조회", description = "인증 필요")
    @GetMapping("/receive")
    private ResponseEntity<?> getReceivedOffers(@AuthenticationPrincipal UserPrincipal principal){
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ErrorResponse("UNAUTHENTICATED", "Unauthenticated", HttpStatus.UNAUTHORIZED.value()));
        }
        try{
            Integer userId = Integer.valueOf(principal.getUserId());
            List<OfferDtos.OfferTradeResponse> list = offerService.getReceivedOffers(userId);
            return ResponseEntity.ok(list);
        } catch (IllegalArgumentException e) {
            return mapIllegalArg(e);
        } catch (Exception e) {
            return error("INTERNAL_SERVER_ERROR", "서버 오류가 발생했습니다", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Operation(summary = "보낸 오퍼 목록 조회", description = "인증 필요")
    @GetMapping("/sent")
    private ResponseEntity<?> getSentOffers(@AuthenticationPrincipal UserPrincipal principal){
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ErrorResponse("UNAUTHENTICATED", "Unauthenticated", HttpStatus.UNAUTHORIZED.value()));
        }
        try{
            Integer userId = Integer.valueOf(principal.getUserId());
            List<OfferDtos.OfferTradeResponse> list = offerService.getSentOffers(userId);
            return ResponseEntity.ok(list);
        } catch (IllegalArgumentException e){
            return mapIllegalArg(e);
        } catch (Exception e){
            return error("INTERNAL_SERVER_ERROR", "서버 오류가 발생했습니다", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Operation(summary = "오퍼 수락", description = "인증 필요")
    @PostMapping("/accept/{offerId}")
    private ResponseEntity<?> acceptOffer(@PathVariable Integer offerId, @AuthenticationPrincipal UserPrincipal principal){
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ErrorResponse("UNAUTHENTICATED", "Unauthenticated", HttpStatus.UNAUTHORIZED.value()));
        }
        Integer userId = Integer.valueOf(principal.getUserId());
        try {
            OfferDtos.OfferResponse resp = offerService.acceptOffer(offerId, userId);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException e) {
            return mapIllegalArg(e);
        } catch (AccessDeniedException e) {
            return error("FORBIDDEN", e.getMessage(), HttpStatus.FORBIDDEN);
        } catch (Exception e) {
            return error("INTERNAL_SERVER_ERROR", "서버 오류가 발생했습니다", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Operation(summary = "오퍼 거절", description = "인증 필요")
    @PostMapping("/reject/{offerId}")
    public ResponseEntity<?> rejectOffer(@PathVariable Integer offerId,
                                         @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ErrorResponse("UNAUTHENTICATED", "Unauthenticated", HttpStatus.UNAUTHORIZED.value()));
        }
        Integer userId = Integer.valueOf(principal.getUserId());
        try {
            OfferDtos.OfferResponse resp = offerService.rejectOffer(offerId, userId);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException e) {
            return mapIllegalArg(e);
        } catch (AccessDeniedException e) {
            return error("FORBIDDEN", e.getMessage(), HttpStatus.FORBIDDEN);
        } catch (Exception e) {
            return error("INTERNAL_SERVER_ERROR", "서버 오류가 발생했습니다", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Operation(summary = "오퍼 취소", description = "인증 필요")
    @DeleteMapping("/cancel/{offerId}")
    public ResponseEntity<?> cancelOffer(@PathVariable Integer offerId,
                                         @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ErrorResponse("UNAUTHENTICATED", "Unauthenticated", HttpStatus.UNAUTHORIZED.value()));
        }
        Integer userId = Integer.valueOf(principal.getUserId());
        try {
            OfferDtos.OfferResponse resp = offerService.cancelOffer(offerId, userId);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException e) {
            return mapIllegalArg(e);
        } catch (AccessDeniedException e) {
            return error("FORBIDDEN", e.getMessage(), HttpStatus.FORBIDDEN);
        } catch (Exception e) {
            return error("INTERNAL_SERVER_ERROR", "서버 오류가 발생했습니다", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @DeleteMapping("/{offerId}")
    public ResponseEntity<?> deleteOffer(@PathVariable Integer offerId) {
        try{
            offerService.deleteOffer(offerId);
            return ResponseEntity.ok().build();
        } catch (IllegalArgumentException e){
            return mapIllegalArg(e);
        } catch (Exception e) {
            return error("INTERNAL_SERVER_ERROR", "서버 오류가 발생했습니다", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
