package com.ssafy.backend.service;

import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.blockchain.Minting;
import com.ssafy.backend.domain.*;
import com.ssafy.backend.dto.ListingDtos;
import com.ssafy.backend.enums.ListingStatus;
import com.ssafy.backend.enums.OfferStatus;
import com.ssafy.backend.enums.TransactionStatus;
import com.ssafy.backend.enums.TransactionType;
import com.ssafy.backend.kms.KmsService;
import com.ssafy.backend.repository.*;
import com.ssafy.backend.s3.S3UrlService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.BigInteger;
import java.sql.Timestamp;
import java.time.Duration;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ListingService {

    private final ListingRepository listingRepo;
    private final UserRepository userRepo;
    private final NftRepository nftRepo;
    private final SoboruWalletRepository walletRepo;
    private final Minting minting;
    private final TransactionRepository txRepo;
    private final KmsService kmsService;
    private final UserRepository userRepository;
    private final NftRepository nftRepository;
    private final OfferRepository offerRepository;
    private final S3UrlService s3UrlService;

    /* ===== 조회 ===== */

    @Transactional(readOnly = true)
    public List<Listing> listAllActive() {
        Timestamp now = new Timestamp(System.currentTimeMillis());
        return listingRepo.findActiveAll(ListingStatus.ACTIVE, now);
    }

    @Transactional(readOnly = true)
    public List<Listing> listActiveByCard(Long cardId) {
        Timestamp now = new Timestamp(System.currentTimeMillis());
        return listingRepo.findActiveByCardId(cardId, ListingStatus.ACTIVE, now);
    }

    @Transactional(readOnly = true)
    public List<Listing> listActiveByNft(Long nftId) {
        Timestamp now = new Timestamp(System.currentTimeMillis());
        return listingRepo.findActiveByNftId(nftId, ListingStatus.ACTIVE, now);
    }

    /* ===== 등록 ===== */

    @Transactional
    public Listing create(ListingDtos.ListingCreateRequest req) {
        User seller = userRepo.findById(Math.toIntExact(req.sellerId()))
                .orElseThrow(() -> new EntityNotFoundException("SELLER_NOT_FOUND"));

        NFT nft = nftRepo.findById(req.nftId())
                .orElseThrow(() -> new EntityNotFoundException("NFT_NOT_FOUND"));

        // 소유자 확인
        if (nft.getOwnerId() == null || !nft.getOwnerId().equals(seller.getId())) {
            throw new IllegalStateException("NOT_NFT_OWNER");
        }

        // 이미 활성 리스팅 존재?
        Timestamp now = new Timestamp(System.currentTimeMillis());
        boolean exists = !listingRepo
                .findActiveByNftId(nft.getId(), ListingStatus.ACTIVE, now)
                .isEmpty();
        if (exists) {
            throw new IllegalStateException("ALREADY_LISTED");
        }

        // expiresAt: DTO는 LocalDateTime → 엔티티 Timestamp 로 변환
        Timestamp expiresAt = (req.expiresAt() != null)
                ? req.expiresAt()
                : new Timestamp(System.currentTimeMillis() + 72L * 60 * 60 * 1000);

        Listing listing = Listing.builder()
                .seller(seller)
                .nft(nft)
                .price(req.price())                 // Long 타입 가정
                .status(ListingStatus.ACTIVE)
                .expiresAt(expiresAt)
                .build();

        return listingRepo.save(listing);
    }

    /* ===== 취소 ===== */

    @Transactional
    public void cancel(Long listingId, ListingDtos.CancelRequest req) {
        Listing listing = listingRepo.findByIdForUpdate(listingId)
                .orElseThrow(() -> new EntityNotFoundException("LISTING_NOT_FOUND"));

        if (!listing.getSeller().getId().equals(Math.toIntExact(req.sellerId()))) {
            throw new IllegalStateException("NOT_SELLER");
        }
        if (listing.getStatus() != ListingStatus.ACTIVE) {
            return; // 이미 종료된 상태면 무시
        }
        Timestamp now = new Timestamp(System.currentTimeMillis());
        if (listing.getExpiresAt() != null && listing.getExpiresAt().before(now)) {
            listing.expire();
        } else {
            listing.cancel();
        }
        listingRepo.save(listing);
    }

    /* ===== 구매 ===== */

    @Transactional
    public void buy(Long listingId, ListingDtos.PurchaseRequest req) {
        // 1) 리스팅 잠금/검증
        Listing listing = listingRepo.findByIdForUpdate(listingId)
                .orElseThrow(() -> new EntityNotFoundException("LISTING_NOT_FOUND"));

        if (listing.getStatus() != ListingStatus.ACTIVE) {
            throw new IllegalStateException("NOT_ACTIVE");
        }
        Timestamp now = new Timestamp(System.currentTimeMillis());
        if (listing.getExpiresAt() != null && listing.getExpiresAt().before(now)) {
            listing.expire();
            listingRepo.save(listing);
            throw new IllegalStateException("LISTING_EXPIRED");
        }

        User seller = listing.getSeller();
        User buyer = userRepo.findById(Math.toIntExact(req.buyerId()))
                .orElseThrow(() -> new EntityNotFoundException("BUYER_NOT_FOUND"));

        if (seller.getId().equals(buyer.getId())) {
            throw new IllegalStateException("CANNOT_BUY_OWN_LISTING");
        }

        // 2) NFT 잠금
        NFT nft = nftRepo.findByIdForUpdate(listing.getNft().getId())
                .orElseThrow(() -> new EntityNotFoundException("NFT_NOT_FOUND"));

        // 3) 소보루 지갑 잠금 + 잔액 확인
        SoboruWallets buyerW = walletRepo.findByUserIdForUpdate(buyer.getId())
                .orElseThrow(() -> new EntityNotFoundException("BUYER_WALLET_NOT_FOUND"));
        SoboruWallets sellerW = walletRepo.findByUserIdForUpdate(seller.getId())
                .orElseThrow(() -> new EntityNotFoundException("SELLER_WALLET_NOT_FOUND"));

        long price = listing.getPrice(); // Listing.price = Long
        BigDecimal priceDec = BigDecimal.valueOf(price);

        if (buyerW.getBalance() == null || buyerW.getBalance().compareTo(priceDec) < 0) {
            throw new IllegalStateException("INSUFFICIENT_SOBORU");
        }

        // 4) 온체인 이전 (safeTransferFrom)
        String fromAddr = seller.getWalletAddress();
        String toAddr   = buyer.getWalletAddress();
        if (fromAddr == null || fromAddr.isBlank() || toAddr == null || toAddr.isBlank()) {
            throw new IllegalStateException("WALLET_ADDRESS_NOT_SET");
        }

        // users 테이블에서 seller의 개인키 가져오기 (예: User 엔티티에 getWalletPrivateKey() 필드/메서드가 있다고 가정)
        String ownerPk = kmsService.decrypt(seller.getWalletPrivateKey());
        if (ownerPk == null || ownerPk.isBlank()) {
            throw new IllegalStateException("SELLER_WALLET_PK_NOT_SET");
        }

        // tokenId 문자열을 BigInteger로 변환 (10진 문자열 가정)
        BigInteger tokenId = new BigInteger(nft.getTokenId());

        try {
            // 실패 시 예외 → 트랜잭션 롤백
            minting.transfer(fromAddr, toAddr, tokenId, ownerPk);
        } catch (Exception chainErr) {
            throw new IllegalStateException("ONCHAIN_TRANSFER_FAILED: " + chainErr.getMessage(), chainErr);
        }

        // 5) 온체인 성공 → DB 갱신
        // 5-1) 소보루 정산
        buyerW.setBalance(buyerW.getBalance().subtract(priceDec));
        sellerW.setBalance(sellerW.getBalance().add(priceDec));

        // 5-2) NFT 소유권 이전
        nft.setOwnerId(buyer.getId());
        nft.setPrice(listing.getPrice().doubleValue());
        // 5-3) 리스팅 완료
        listing.sold();

        // 5-4) 거래내역 적재
        Transaction tx = Transaction.builder()
                .type(TransactionType.LISTING)                    // enum 네이밍에 맞춰 사용
                .price(priceDec)
                .platformFee(0.0)                                 // 수수료 로직 있으면 반영
                .status(TransactionStatus.CONFIRMED)              // enum 네이밍에 맞춰 사용
                .createdAt(new Timestamp(System.currentTimeMillis()))
                .seller(seller)
                .buyer(buyer)
                .nft(nft)
                .listing(listing)
                .build();

        // 6) 저장
        walletRepo.save(buyerW);
        walletRepo.save(sellerW);
        nftRepo.save(nft);
        listingRepo.save(listing);
        txRepo.save(tx); // ✅ 거래내역 저장

        now = new Timestamp(System.currentTimeMillis());
        List<Offer> pendings = offerRepository.findPendingByNft(nft.getId());

        // 배치별로 한 번만 환불하도록 batchId 수집
        java.util.Set<String> touchedBatches = new java.util.HashSet<>();

        for (Offer o : pendings) {
            o.setStatus(OfferStatus.REJECTED);
            o.setRejectedAt(now);
            // 배치 없는 단일 오퍼는 즉시 환불
            if (o.getBatchId() == null) {
                SoboruWallets bw = walletRepo.findByUserIdForUpdate(o.getBuyer().getId())
                        .orElseThrow(() -> new IllegalArgumentException("buyer wallet not found"));
                bw.setBalance(bw.getBalance().add(o.getPrice()));
                walletRepo.save(bw);
            } else {
                touchedBatches.add(o.getBatchId());
            }
        }
        offerRepository.saveAll(pendings);

        // 배치 오퍼 환불: “배치 전체가 종료되었고(=대기 없음), ACCEPTED도 없다”면 1회 환불
        for (String batchId : touchedBatches) {
            refundBatchIfClosedWithoutAcceptance(batchId);
        }

    }

    public ListingDtos.ListingDetailRequest getListingById(Long listingId) {
        Listing listing = listingRepo.findById(listingId).orElseThrow(() -> new EntityNotFoundException("LISTING_NOT_FOUND"));
        User seller = userRepository.findById(listing.getSeller().getId()).orElseThrow(() -> new EntityNotFoundException("SELLER_NOT_FOUND"));
        NFT nft = nftRepository.findById(listing.getNft().getId()).orElseThrow(() -> new EntityNotFoundException("NFT_NOT_FOUND"));

        ListingDtos.ListingDetailRequest response = new ListingDtos.ListingDetailRequest(
                listing.getId().intValue(),
                seller.getId(),
                seller.getName(),
                s3UrlService.presignedGet(seller.getProfileImageBucket(),seller.getProfileImageKey(), Duration.ofMinutes(30)),
                String.valueOf(nft.getSerialNum()),
                listing.getCreatedAt(),
                listing.getExpiresAt(),
                listing.getPrice().intValue()

        );
        return response;
    }

    private void refundBatchIfClosedWithoutAcceptance(String batchId) {
        List<Offer> all = offerRepository.findByBatchId(batchId);
        boolean anyAccepted = all.stream().anyMatch(o -> o.getStatus() == OfferStatus.ACCEPTED);
        if (anyAccepted) return;
        boolean anyPending = all.stream().anyMatch(o -> o.getStatus() == OfferStatus.PENDING);
        if (anyPending) return;

        Offer sample = all.get(0);
        Integer buyerId = sample.getBuyer().getId();

        SoboruWallets wallet = walletRepo.findByUserIdForUpdate(buyerId)
                .orElseThrow(() -> new IllegalArgumentException("buyer wallet not found"));
        wallet.setBalance(wallet.getBalance().add(sample.getPrice()));
        walletRepo.save(wallet);
    }
}
