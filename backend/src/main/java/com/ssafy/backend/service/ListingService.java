package com.ssafy.backend.service;

import com.ssafy.backend.domain.*;
import com.ssafy.backend.dto.ListingDtos;
import com.ssafy.backend.repository.ListingRepository;
import com.ssafy.backend.repository.NftRepository;
import com.ssafy.backend.repository.UserRepository;
import com.ssafy.backend.enums.ListingStatus;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ListingService {

    private final ListingRepository listingRepo;
    private final UserRepository userRepo;
    private final NftRepository nftRepo;

    /* ===== 조회 ===== */

    @Transactional(readOnly = true)
    public List<Listings> listAllActive() {
        return listingRepo.findActiveAll(ListingStatus.ACTIVE, LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    public List<Listings> listActiveByCard(Long cardId) {
        return listingRepo.findActiveByCardId(cardId, ListingStatus.ACTIVE, LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    public List<Listings> listActiveByNft(Long nftId) {
        return listingRepo.findActiveByNftId(nftId, ListingStatus.ACTIVE, LocalDateTime.now());
    }

    /* ===== 등록 ===== */

    @Transactional
    public Listings create(ListingDtos.CreateRequest req) {
        var seller = userRepo.findById(Math.toIntExact(req.sellerId()))
                .orElseThrow(() -> new EntityNotFoundException("SELLER_NOT_FOUND"));
        var nft = nftRepo.findById(req.nftId())
                .orElseThrow(() -> new EntityNotFoundException("NFT_NOT_FOUND"));

        // 소유자 확인
        if (nft.getOwnerId() == null || !nft.getOwnerId().equals(seller.getId())) {
            throw new IllegalStateException("NOT_NFT_OWNER");
        }

        // 이미 활성 리스팅 존재?
        var exists = listingRepo.findActiveByNftId(nft.getId(), ListingStatus.ACTIVE, LocalDateTime.now());
        if (!exists.isEmpty()) {
            throw new IllegalStateException("ALREADY_LISTED");
        }

        // 만료 시각 결정
        LocalDateTime expiresAt = req.expiresAt();
        if (expiresAt == null) {
            expiresAt = LocalDateTime.now().plusHours(72);
        }

        var listing = Listings.builder()
                .seller(seller)
                .nft(nft)
                .price(req.price())
                .status(ListingStatus.ACTIVE)
                .expiresAt(expiresAt)
                .build();

        return listingRepo.save(listing);
    }

    /* ===== 취소 ===== */

    @Transactional
    public void cancel(Long listingId, ListingDtos.CancelRequest req) {
        var listing = listingRepo.findByIdForUpdate(listingId)
                .orElseThrow(() -> new EntityNotFoundException("LISTING_NOT_FOUND"));

        if (!listing.getSeller().getId().equals(Math.toIntExact(req.sellerId()))) {
            throw new IllegalStateException("NOT_SELLER");
        }
        if (listing.getStatus() != ListingStatus.ACTIVE) {
            return; // 이미 종료된 상태면 무시
        }
        if (listing.getExpiresAt().isBefore(LocalDateTime.now())) {
            listing.expire();
        } else {
            listing.cancel();
        }
        listingRepo.save(listing);
    }

    /* ===== 구매 ===== */

    @Transactional
    public void buy(Long listingId, ListingDtos.PurchaseRequest req) {
        var listing = listingRepo.findByIdForUpdate(listingId)
                .orElseThrow(() -> new EntityNotFoundException("LISTING_NOT_FOUND"));

        if (listing.getStatus() != ListingStatus.ACTIVE) {
            throw new IllegalStateException("NOT_ACTIVE");
        }
        if (listing.getExpiresAt().isBefore(LocalDateTime.now())) {
            listing.expire();
            listingRepo.save(listing);
            throw new IllegalStateException("LISTING_EXPIRED");
        }

        var buyer = userRepo.findById(Math.toIntExact(req.buyerId()))
                .orElseThrow(() -> new EntityNotFoundException("BUYER_NOT_FOUND"));

        if (listing.getSeller().getId().equals(buyer.getId())) {
            throw new IllegalStateException("CANNOT_BUY_OWN_LISTING");
        }

        // === 여기서 결제/정산/온체인 이전 로직 연동 가능 ===
        // ex) 토큰 결제, 수수료/로열티 정산 등

        // NFT 소유권 이전
        var nft = listing.getNft();
        nft.setOwnerId(buyer.getId()); // Nft 엔티티에 setOwner(User) 세터가 있어야 함

        // 리스팅 상태 갱신
        listing.sold();

        // 저장
        nftRepo.save(nft);
        listingRepo.save(listing);
    }
}
