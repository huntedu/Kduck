package com.ssafy.backend.controller;

import com.ssafy.backend.domain.Listing;
import com.ssafy.backend.dto.ListingDtos;
import com.ssafy.backend.service.ListingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "Listing", description = "리스팅 조회/등록/취소/구매")
@RestController
@RequestMapping("/listings")
@RequiredArgsConstructor
public class ListingController {

    private final ListingService svc;

    @Operation(summary = "전체 활성 리스팅 조회")
    @GetMapping
    public ResponseEntity<List<ListingDtos.ListingView>> listAll() {
        return ResponseEntity.ok(svc.listAllActive().stream().map(this::toView).toList());
    }

    // 카드별 활성 리스팅
    @GetMapping("/cards/{cardId}")
    public ResponseEntity<List<ListingDtos.ListingView>> listByCard(@PathVariable("cardId") Long cardId) {
        return ResponseEntity.ok(svc.listActiveByCard(cardId).stream().map(this::toView).toList());
    }

    @Operation(summary = "NFT별 활성 리스팅 조회")
    @GetMapping("/nfts/{nftId}")
    public ResponseEntity<List<ListingDtos.ListingView>> listByNft(@PathVariable("nftId") Long nftId) {
        return ResponseEntity.ok(svc.listActiveByNft(nftId).stream().map(this::toView).toList());
    }

    @Operation(summary = "리스팅 등록")
    @PostMapping
    public ResponseEntity<?> create(@RequestBody ListingDtos.ListingCreateRequest req) {
        try {
            Listing saved = svc.create(req);
            return ResponseEntity.ok(toView(saved));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
        }
    }

    @Operation(summary = "리스팅 취소")
    @DeleteMapping("/{listingId}")
    public ResponseEntity<?> cancel(@PathVariable("listingId") Long listingId,
                                    @RequestBody ListingDtos.CancelRequest req) {
        try {
            svc.cancel(listingId, req);
            return ResponseEntity.ok(Map.of("message", "Listing canceled"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
        }
    }

    @Operation(summary = "리스팅 구매")
    @PostMapping("/{listingId}/buy")
    public ResponseEntity<?> buy(@PathVariable("listingId") Long listingId,
                                 @RequestBody ListingDtos.PurchaseRequest req) {
        try {
            svc.buy(listingId, req);
            return ResponseEntity.ok(Map.of("message", "Purchase success"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{listingId}")
    public ListingDtos.ListingDetailRequest getListingById(@PathVariable("listingId")  Long listingId) {
        try{
            return svc.getListingById(listingId);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    /* ===== mapper ===== */

    private ListingDtos.ListingView toView(Listing l) {
        return new ListingDtos.ListingView(
                l.getId(),
                l.getPrice().longValue(), // BigDecimal → long 변환
                l.getStatus().name(),
                l.getSeller().getId().longValue(),
                l.getNft().getId(),
                l.getCreatedAt(),
                l.getExpiresAt()
        );
    }
}
