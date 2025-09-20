package com.ssafy.backend.service;

import com.ssafy.backend.blockchain.Minting;
import com.ssafy.backend.domain.*;
import com.ssafy.backend.dto.ListingDtos;
import com.ssafy.backend.repository.ListingRepository;
import com.ssafy.backend.repository.NftRepository;
import com.ssafy.backend.repository.SoboruWalletRepository;
import com.ssafy.backend.repository.TransactionRepository;
import com.ssafy.backend.repository.UserRepository;
import com.ssafy.backend.enums.ListingStatus;
import com.ssafy.backend.enums.TransactionStatus;
import com.ssafy.backend.enums.TransactionType;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.sql.Timestamp;
import java.util.List;
import java.math.BigDecimal;
import java.math.BigInteger;

@Service
@RequiredArgsConstructor
public class ListingService {

    private final ListingRepository listingRepo;
    private final UserRepository userRepo;
    private final NftRepository nftRepo;
    private final SoboruWalletRepository walletRepo;
    private final Minting minting;
    private final TransactionRepository txRepo;

    /* ===== 조회 ===== */

    @Transactional(readOnly = true)
    public List<Listing> listAllActive() {
        return listingRepo.findActiveAll(ListingStatus.ACTIVE, LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    public List<Listing> listActiveByCard(Long cardId) {
        return listingRepo.findActiveByCardId(cardId, ListingStatus.ACTIVE, LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    public List<Listing> listActiveByNft(Long nftId) {
        return listingRepo.findActiveByNftId(nftId, ListingStatus.ACTIVE, LocalDateTime.now());
    }

    /* ===== 등록 ===== */

    @Transactional
    public Listing create(ListingDtos.CreateRequest req) {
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

        var listing = Listing.builder()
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
        
        var seller = listing.getSeller();
        var buyer = userRepo.findById(Math.toIntExact(req.buyerId()))
                .orElseThrow(() -> new EntityNotFoundException("BUYER_NOT_FOUND"));

        if (seller.getId().equals(buyer.getId())) {
            throw new IllegalStateException("CANNOT_BUY_OWN_LISTING");
        }

        // 3) NFT 잠금
        var nft = nftRepo.findByIdForUpdate(listing.getNft().getId())
                .orElseThrow(() -> new EntityNotFoundException("NFT_NOT_FOUND"));

        // 4) 소보루 지갑 잠금 + 잔액 확인
        var buyerW  = walletRepo.findByUserIdForUpdate(buyer.getId())
                .orElseThrow(() -> new EntityNotFoundException("BUYER_WALLET_NOT_FOUND"));
        var sellerW = walletRepo.findByUserIdForUpdate(seller.getId())
                .orElseThrow(() -> new EntityNotFoundException("SELLER_WALLET_NOT_FOUND"));

        long price = listing.getPrice(); // Listing.price 타입이 Long

        if (buyerW.getBalance().longValue() < price) {
            throw new IllegalStateException("INSUFFICIENT_SOBORU");
        }
        
        // 5) 온체인 이전 (safeTransferFrom)
        // - from/to 주소는 User 테이블의 walletAddress 사용
        String fromAddr = seller.getWalletAddress();
        String toAddr   = buyer.getWalletAddress();
        if (fromAddr == null || fromAddr.isBlank() || toAddr == null || toAddr.isBlank()) {
            throw new IllegalStateException("WALLET_ADDRESS_NOT_SET");
        }

        // NFT.tokenId는 String이므로 BigInteger로 변환
        BigInteger tokenId = new BigInteger(nft.getTokenId());

        try {
            // 컨트랙트 주소는 Minting 안에 주입된 환경변수 사용
            // 성공하지 못하면 예외를 던지도록 하고, 트랜잭션 전체 롤백
            minting.transfer(fromAddr, toAddr, tokenId);
        } catch (Exception chainErr) {
            // 체인 실패 → DB 변경 없이 롤백
            throw new IllegalStateException("ONCHAIN_TRANSFER_FAILED: " + chainErr.getMessage(), chainErr);
        }

        // 6) 온체인 성공 → DB 갱신
        //    6-1) 소보루 정산(간단 버전: 수수료/로열티 없음)
        buyerW.setBalance(buyerW.getBalance().subtract(BigDecimal.valueOf(price)));
        sellerW.setBalance(sellerW.getBalance().add(BigDecimal.valueOf(price)));

        //    6-2) NFT 소유권 이전 (ownerId만 변경)
        nft.setOwnerId(buyer.getId());

        //    6-3) 리스팅 상태 완료
        listing.sold();

        Transaction tx = Transaction.builder()
            .type(TransactionType.LISTING)                 
            .price(BigDecimal.valueOf(price))                  
            .platformFee(0.0)                                  
            .status(TransactionStatus.CONFIRMED)               
            .createdAt(new Timestamp(System.currentTimeMillis()))
            .seller(seller)
            .buyer(buyer)
            .nft(nft)
            .listing(listing)                                
            .build();

        // 7) 저장
        walletRepo.save(buyerW);
        walletRepo.save(sellerW);
        nftRepo.save(nft);
        listingRepo.save(listing);
    }
}
