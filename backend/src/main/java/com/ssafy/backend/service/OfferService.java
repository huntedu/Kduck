package com.ssafy.backend.service;

import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.blockchain.Minting;
import com.ssafy.backend.domain.*;
import com.ssafy.backend.dto.OfferDtos;
import com.ssafy.backend.enums.ListingStatus;
import com.ssafy.backend.enums.OfferStatus;
import com.ssafy.backend.enums.TransactionStatus;
import com.ssafy.backend.enums.TransactionType;
import com.ssafy.backend.kms.KmsService;
import com.ssafy.backend.repository.*;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.BigInteger;
import java.nio.file.AccessDeniedException;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class OfferService {
    private final OfferRepository offerRepository;
    private final UserRepository userRepository;
    private final NftRepository nftRepository;
    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;
    private final SoboruWalletRepository walletRepository;
    private final IPFSService  ipfsService;
    private final EntityManager em;
    private final Minting minting;
    private final KmsService kmsService;
    private final ListingRepository listingRepository;

    @Transactional
    public OfferDtos.OfferResponse createNftOffer(OfferDtos.CreateNftOfferRequest request) {
        User buyer = userRepository.findById(request.userId())
                .orElseThrow(() -> new IllegalArgumentException("buyer not found"));

        NFT nft = nftRepository.findById(Long.valueOf(request.nftId()))
                .orElseThrow(() -> new IllegalArgumentException("nft not found"));

        Integer seller_id = nft.getOwnerId();

        User seller = userRepository.findById(seller_id)
                .orElseThrow(() -> new IllegalArgumentException("buyer not found"));

        if (seller.getId().equals(buyer.getId())) {
            throw new IllegalArgumentException("cannot offer to your own NFT");
        }

        Card card = cardRepository.findById(nft.getCardId());
        if (offerRepository.existsPendingByBuyerAndCard(buyer.getId(), card.getId())) {
            throw new IllegalArgumentException("existing pending offer for this card");
        }

        SoboruWallets wallet = walletRepository.findByUserIdForUpdate(buyer.getId())
                .orElseThrow(() -> new IllegalArgumentException("wallet not found"));
        ensureEnoughBalance(wallet, request.price());
        deduct(wallet, request.price());
        walletRepository.save(wallet);

        Timestamp now = Timestamp.valueOf(LocalDateTime.now());
        Timestamp expiredAt = Timestamp.valueOf(LocalDateTime.now().plusDays(request.duration()));


        Offer offer = Offer.builder()
                .price(request.price())
                .status(OfferStatus.PENDING)
                .createdAt(now)
                .expiredAt(expiredAt)
                .seller(seller)
                .buyer(buyer)
                .nft(nft)
                .card(card)
                .build();

        Offer saved = offerRepository.save(offer);

        return new OfferDtos.OfferResponse(
                saved.getId(),
                "NFT",
                saved.getPrice(),
                saved.getStatus(),
                now,
                now,
                null,
                null,
                expiredAt,
                seller.getId(),
                buyer.getId(),
                nft.getId(),
                nft.getCardId()
        );
    }
    @Transactional
    public List<OfferDtos.OfferResponse> createCardOffer(OfferDtos.CreateCardOfferRequest request) {
            User buyer = userRepository.findById(request.userId())
                    .orElseThrow(() -> new IllegalArgumentException("buyer not found"));

            Card card = cardRepository.findById(request.cardId())
                    .orElseThrow(() -> new IllegalArgumentException("card not found"));

            if (request.duration() == null || request.duration() <= 0) {
                throw new IllegalArgumentException("duration must be > 0");
            }
            if (request.price() == null || request.price().signum() <= 0) {
                throw new IllegalArgumentException("price must be > 0");
            }
            if (offerRepository.existsPendingByBuyerAndCard(buyer.getId(), card.getId())) {
                throw new IllegalArgumentException("existing pending offer for this card");
            }
            List<NFT> nfts = nftRepository.findByCardId(request.cardId().longValue());
            if (nfts.isEmpty()) return List.of();

            SoboruWallets wallet = walletRepository.findByUserIdForUpdate(buyer.getId())
                    .orElseThrow(() -> new IllegalArgumentException("wallet not found"));
            ensureEnoughBalance(wallet, request.price());
            deduct(wallet, request.price());
            walletRepository.save(wallet);
            String batchId = java.util.UUID.randomUUID().toString();

            List<NFT> targetNfts = new ArrayList<>();
            List<Long> targetNftIds = new ArrayList<>();
            for (NFT n : nfts) {
                Integer ownerId = n.getOwnerId();
                if (ownerId == null || ownerId.equals(buyer.getId())) continue;
                targetNfts.add(n);
                targetNftIds.add(n.getId());
            }
            if (targetNfts.isEmpty()) return List.of();

            List<Long> existingNftIds = offerRepository.findPendingOfferNftIdsForBuyerAndPrice(
                    buyer.getId(), request.price(), targetNftIds
            );
            Set<Long> existingSet = new HashSet<>(existingNftIds);

            Timestamp now = Timestamp.valueOf(LocalDateTime.now());
            Timestamp expiredAt = Timestamp.valueOf(LocalDateTime.now().plusDays(request.duration()));

            List<Offer> toSave = new ArrayList<>();

            for (NFT nft : targetNfts) {
                if (existingSet.contains(nft.getId())) continue;

                Integer ownerId = nft.getOwnerId();
                User sellerRef = em.getReference(User.class, ownerId);

                Offer offer = Offer.builder()
                        .price(request.price())
                        .status(OfferStatus.PENDING)
                        .createdAt(now)
                        .rejectedAt(null)
                        .canceledAt(null)
                        .expiredAt(expiredAt)
                        .seller(sellerRef)
                        .buyer(buyer)
                        .nft(nft)
                        .card(card)
                        .batchId(batchId)
                        .build();

                toSave.add(offer);
            }

            if (toSave.isEmpty()) return List.of();

            List<Offer> saved = offerRepository.saveAll(toSave);

            return saved.stream().map(o ->
                    new OfferDtos.OfferResponse(
                            o.getId(),
                            "SPECIFIC_SERIAL",
                            request.price(),
                            o.getStatus(),
                            o.getCreatedAt(),
                            o.getCreatedAt(),
                            null,
                            o.getCanceledAt(),
                            o.getExpiredAt(),
                            o.getSeller().getId(),
                            o.getBuyer().getId(),
                            o.getNft() != null ? o.getNft().getId() : null,
                            card.getId().longValue()
                    )
            ).toList();
        }

    public List<OfferDtos.OfferTradeResponse> getReceivedOffers(Integer userId) {
        List<Offer> offers = offerRepository.findAllBySellerIdWithBuyerAndNft(userId);
        if (offers.isEmpty()) return List.of();

        List<OfferDtos.OfferTradeResponse> result = new ArrayList<>(offers.size());
        for (Offer o : offers) {
            String cardTitle = null;
            String imgUrl   = null;
            Integer serialNumber = null;
            String sendUsername = null;
            if(o.getCard()==null){
                Card nftCard = cardRepository.findById(o.getNft().getCardId());

                cardTitle = nftCard.getTitle();
                imgUrl = ipfsService.toIpfsUrl(nftCard.getImgCid(), nftCard.getImgFilename());
                serialNumber = o.getNft().getSerialNum();
                sendUsername = o.getBuyer().getName();
                result.add(new OfferDtos.OfferTradeResponse(
                        o.getId(),
                        cardTitle,
                        imgUrl,
                        serialNumber,
                        sendUsername,
                        o.getPrice(),
                        o.getStatus(),
                        o.getCreatedAt(),
                        o.getExpiredAt()

                ));

            }else{
                cardTitle = o.getCard().getTitle();
                imgUrl = ipfsService.toIpfsUrl(o.getCard().getImgCid(), o.getCard().getImgFilename());
                serialNumber = o.getNft().getSerialNum();
                sendUsername = o.getBuyer().getName();
                result.add(new OfferDtos.OfferTradeResponse(
                        o.getId(),
                        cardTitle,
                        imgUrl,
                        serialNumber,
                        sendUsername,
                        o.getPrice(),
                        o.getStatus(),
                        o.getCreatedAt(),
                        o.getExpiredAt()

                ));
            }

        }
        return result;
    }

    public List<OfferDtos.OfferTradeResponse> getSentOffers(Integer userId) {
        List<Offer> offers = offerRepository.findAllByBuyerIdWithSellerAndNft(userId);
        if (offers.isEmpty()) return List.of();

        List<OfferDtos.OfferTradeResponse> result = new ArrayList<>(offers.size());
        for (Offer o : offers) {
            String cardTitle = null;
            String imgUrl   = null;
            Integer serialNumber = null;
            String sendUsername = null;
            if(o.getCard()==null){
                Card nftCard = cardRepository.findById(o.getNft().getCardId());

                cardTitle = nftCard.getTitle();
                imgUrl = ipfsService.toIpfsUrl(nftCard.getImgCid(), nftCard.getImgFilename());
                serialNumber = o.getNft().getSerialNum();
                sendUsername = o.getSeller().getName();
                result.add(new OfferDtos.OfferTradeResponse(
                        o.getId(),
                        cardTitle,
                        imgUrl,
                        serialNumber,
                        sendUsername,
                        o.getPrice(),
                        o.getStatus(),
                        o.getCreatedAt(),
                        o.getExpiredAt()

                ));

            }else{
                cardTitle = o.getCard().getTitle();
                imgUrl = ipfsService.toIpfsUrl(o.getCard().getImgCid(), o.getCard().getImgFilename());
                serialNumber = o.getNft().getSerialNum();
                sendUsername = o.getSeller().getName();
                result.add(new OfferDtos.OfferTradeResponse(
                        o.getId(),
                        cardTitle,
                        imgUrl,
                        serialNumber,
                        sendUsername,
                        o.getPrice(),
                        o.getStatus(),
                        o.getCreatedAt(),
                        o.getExpiredAt()

                ));
            }

        }
        return result;
    }

    @Transactional
    public OfferDtos.OfferResponse acceptOffer(Integer offerId, Integer userId) throws Exception {
        Offer offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new IllegalArgumentException("offer not found"));

        if (offer.getStatus() != OfferStatus.PENDING) {
            throw new IllegalArgumentException("offer is not pending");
        }
        if (!offer.getSeller().getId().equals(userId)) {
            throw new AccessDeniedException("not the owner of this offer");
        }
        if (offer.getExpiredAt() != null && offer.getExpiredAt().before(Timestamp.valueOf(LocalDateTime.now()))) {
            throw new IllegalArgumentException("offer expired");
        }

        NFT nft = nftRepository.findByIdForUpdate(offer.getNft().getId())
                .orElseThrow(() -> new IllegalArgumentException("nft not found"));
        if (!offer.getSeller().getId().equals(nft.getOwnerId()))
            throw new IllegalArgumentException("seller no longer owns this nft");

        String batchId = offer.getBatchId();
        if (batchId != null && offerRepository.countAcceptedInBatch(batchId) > 0) {
            throw new IllegalArgumentException("another offer in this batch already accepted");
        }

        String fromAddr = offer.getSeller().getWalletAddress();
        String toAddr   = offer.getBuyer().getWalletAddress();
        if (fromAddr == null || fromAddr.isBlank() || toAddr == null || toAddr.isBlank()) {
            throw new IllegalArgumentException("wallet address missing");
        }
        // users 테이블에서 seller의 개인키 가져오기 (예: User 엔티티에 getWalletPrivateKey() 필드/메서드가 있다고 가정)
        String ownerPk = kmsService.decrypt(offer.getSeller().getWalletPrivateKey());

        if (ownerPk == null || ownerPk.isBlank()) {
            throw new IllegalStateException("SELLER_WALLET_PK_NOT_SET");
}
        BigInteger tokenId;
        try {
            tokenId = new BigInteger(nft.getTokenId());
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("invalid tokenId format");
        }

        minting.transfer(fromAddr, toAddr, tokenId,ownerPk);

        Timestamp now = Timestamp.valueOf(LocalDateTime.now());
        offer.setStatus(OfferStatus.ACCEPTED);

        List<Listing> actives = listingRepository.findActiveByNftId(
                nft.getId(), ListingStatus.ACTIVE, now
        );
        for (Listing l : actives) {
            l.cancel();
        }
        listingRepository.saveAll(actives);

        nft.setOwnerId(offer.getBuyer().getId());
        nft.setPrice(offer.getPrice().doubleValue());
        nftRepository.save(nft);

        SoboruWallets sellerWallet = walletRepository.findByUserIdForUpdate(offer.getSeller().getId())
                .orElseThrow(() -> new IllegalArgumentException("seller wallet not found"));
        sellerWallet.setBalance(sellerWallet.getBalance().add(offer.getPrice()));
        walletRepository.save(sellerWallet);

        if (batchId != null) {
            List<Offer> siblings = offerRepository.findPendingSiblings(batchId);
            for (Offer s : siblings) {
                if (!s.getId().equals(offer.getId())) {
                    s.setStatus(OfferStatus.CANCELED);
                    s.setCanceledAt(now);
                }
            }
            offerRepository.saveAll(siblings);
        }

        List<Offer> competitors = offerRepository.findPendingCompetitorsForNft(nft.getId(), offer.getId());
        for (Offer c : competitors) {
            c.setStatus(OfferStatus.REJECTED);
            c.setRejectedAt(now);
            offerRepository.save(c);

            if (c.getBatchId() == null) {
                SoboruWallets bw = walletRepository.findByUserIdForUpdate(c.getBuyer().getId())
                        .orElseThrow(() -> new IllegalArgumentException("buyer wallet not found"));
                bw.setBalance(bw.getBalance().add(c.getPrice()));
                walletRepository.save(bw);
            }
        }

        Transaction tx = Transaction.builder()
                .type(TransactionType.OFFER)
                .price(offer.getPrice())
                .status(TransactionStatus.CONFIRMED)
                .createdAt(now)
                .seller(offer.getSeller())
                .buyer(offer.getBuyer())
                .nft(offer.getNft())
                .offer(offer)
                .build();
        transactionRepository.save(tx);

        offerRepository.save(offer);

        return new OfferDtos.OfferResponse(
                offer.getId(),
                offer.getCard() != null ? "CARD" : "NFT",
                offer.getPrice(),
                offer.getStatus(),
                offer.getCreatedAt(),
                now,
                offer.getRejectedAt(),
                null,
                offer.getExpiredAt(),
                offer.getSeller().getId(),
                offer.getBuyer().getId(),
                offer.getNft() != null ? offer.getNft().getId() : null,
                offer.getCard() != null ? offer.getCard().getId().longValue() : null
        );
    }

    @Transactional
    public OfferDtos.OfferResponse rejectOffer(Integer offerId, Integer userId) throws AccessDeniedException {
        Offer offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new IllegalArgumentException("Offer not found"));

        if (!offer.getSeller().getId().equals(userId)) {
            throw new AccessDeniedException("Only seller can reject this offer");
        }

        if (offer.getStatus() != OfferStatus.PENDING) {
            throw new IllegalArgumentException("Offer is not pending");
        }
        Timestamp now = Timestamp.valueOf(LocalDateTime.now());
        offer.setStatus(OfferStatus.REJECTED);
        offer.setRejectedAt(now);
        Offer saved = offerRepository.save(offer);

        if (offer.getBatchId() == null) {
            SoboruWallets bw = walletRepository.findByUserIdForUpdate(offer.getBuyer().getId())
                    .orElseThrow(() -> new IllegalArgumentException("buyer wallet not found"));
            bw.setBalance(bw.getBalance().add(offer.getPrice()));
            walletRepository.save(bw);
        } else {
            refundIfBatchAllClosedAndNoAcceptance(offer);
        }

        return new OfferDtos.OfferResponse(
                saved.getId(),
                saved.getCard() != null ? "CARD" : "NFT",
                saved.getPrice(),
                saved.getStatus(),
                saved.getCreatedAt(),
                now,
                now,
                saved.getCanceledAt(),
                saved.getExpiredAt(),
                saved.getSeller() != null ? saved.getSeller().getId() : null,
                saved.getBuyer() != null ? saved.getBuyer().getId() : null,
                saved.getNft().getId().longValue(),
                saved.getCard() != null ? saved.getCard().getId().longValue() : null
        );
    }

    @Transactional
    public OfferDtos.OfferResponse cancelOffer(Integer offerId, Integer userId) throws AccessDeniedException {
        Offer offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new IllegalArgumentException("Offer not found"));

        if (!offer.getBuyer().getId().equals(userId)) {
            throw new AccessDeniedException("Only buyer can cancel this offer");
        }

        if (offer.getStatus() != OfferStatus.PENDING) {
            throw new IllegalArgumentException("Offer is not pending");
        }

        Timestamp now = Timestamp.valueOf(LocalDateTime.now());

        offer.setStatus(OfferStatus.CANCELED);
        offer.setCanceledAt(now);

        Offer saved = offerRepository.save(offer);

        if (offer.getBatchId() == null) {
            SoboruWallets bw = walletRepository.findByUserIdForUpdate(offer.getBuyer().getId())
                    .orElseThrow(() -> new IllegalArgumentException("buyer wallet not found"));
            bw.setBalance(bw.getBalance().add(offer.getPrice()));
            walletRepository.save(bw);
        } else {
            refundIfBatchAllClosedAndNoAcceptance(offer);
        }

        return new OfferDtos.OfferResponse(
                saved.getId(),
                saved.getCard() != null ? "CARD" : "NFT",
                saved.getPrice(),
                saved.getStatus(),
                saved.getCreatedAt(),
                now,
                saved.getRejectedAt(),
                now,
                saved.getExpiredAt(),
                saved.getSeller() != null ? saved.getSeller().getId() : null,
                saved.getBuyer() != null ? saved.getBuyer().getId() : null,
                saved.getNft().getId().longValue(),
                saved.getCard() != null ? saved.getCard().getId().longValue() : null
        );
    }

    private static void ensureEnoughBalance(SoboruWallets wallet, BigDecimal required) {
        if (required == null || required.signum() <= 0) {
            throw new IllegalArgumentException("price must be > 0");
        }
        if (wallet.getBalance() == null) {
            throw new IllegalArgumentException("wallet has no balance");
        }
        if (wallet.getBalance().compareTo(required) < 0) {
            throw new IllegalArgumentException("insufficient balance");
        }
    }

    private static void deduct(SoboruWallets wallet, BigDecimal amount) {
        wallet.setBalance(wallet.getBalance().subtract(amount));
    }
    private void refundIfBatchAllClosedAndNoAcceptance(Offer changed) {
        String batchId = changed.getBatchId();
        if (batchId == null) return;

        List<Offer> all = offerRepository.findByBatchId(batchId);
        boolean anyAccepted = all.stream().anyMatch(o -> o.getStatus() == OfferStatus.ACCEPTED);
        if (anyAccepted) return;

        boolean anyPending = all.stream().anyMatch(o -> o.getStatus() == OfferStatus.PENDING);
        if (anyPending) return;

        Integer buyerId = changed.getBuyer().getId();
        SoboruWallets wallet = walletRepository.findByUserIdForUpdate(buyerId)
                .orElseThrow(() -> new IllegalArgumentException("buyer wallet not found"));
        wallet.setBalance(wallet.getBalance().add(changed.getPrice()));
        walletRepository.save(wallet);
    }

    public void deleteOffer(Integer offerId) {
        offerRepository.deleteById(offerId);
    }
}
