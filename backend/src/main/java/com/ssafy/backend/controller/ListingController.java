package com.ssafy.backend.controller;

import com.ssafy.backend.domain.Listings;
import com.ssafy.backend.dto.ListingDtos;
import com.ssafy.backend.service.ListingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/listings")
@RequiredArgsConstructor
public class ListingController {

    private final ListingService svc;

    /* ===== 조회 ===== */

    // 전체 활성 리스팅
    @GetMapping
    public List<ListingDtos.ListingView> listAll() {
        return svc.listAllActive().stream().map(this::toView).toList();
    }

    // 카드별 활성 리스팅 (카드 기준이 필요없으면 이 엔드포인트는 생략해도 됨)
    @GetMapping("/cards/{cardId}")
    public List<ListingDtos.ListingView> listByCard(@PathVariable Long cardId) {
        return svc.listActiveByCard(cardId).stream().map(this::toView).toList();
    }

    // NFT별 활성 리스팅
    @GetMapping("/nfts/{nftId}")
    public List<ListingDtos.ListingView> listByNft(@PathVariable Long nftId) {
        return svc.listActiveByNft(nftId).stream().map(this::toView).toList();
    }

    /* ===== 등록 ===== */

    @PostMapping
    public ListingDtos.ListingView create(@RequestBody ListingDtos.CreateRequest req) {
        Listings saved = svc.create(req);
        return toView(saved);
    }

    /* ===== 취소 ===== */

    @DeleteMapping("/{listingId}")
    public void cancel(@PathVariable Long listingId,
                       @RequestBody ListingDtos.CancelRequest req) {
        svc.cancel(listingId, req);
    }

    /* ===== 구매 ===== */

    @PostMapping("/{listingId}/buy")
    public void buy(@PathVariable Long listingId,
                    @RequestBody ListingDtos.PurchaseRequest req) {
        svc.buy(listingId, req);
    }

    /* ===== mapper ===== */

    private ListingDtos.ListingView toView(Listings l) {
        return new ListingDtos.ListingView(
                l.getId(),
                l.getPrice(),
                l.getStatus().name(),
                l.getSeller().getId().longValue(),
                l.getNft().getId(),
                l.getCreatedAt(),
                l.getExpiresAt()
        );
    }
}
