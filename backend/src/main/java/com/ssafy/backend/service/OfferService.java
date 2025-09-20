package com.ssafy.backend.service;

import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.domain.*;
import com.ssafy.backend.dto.OfferDtos;
import com.ssafy.backend.enums.OfferStatus;
import com.ssafy.backend.enums.TransactionStatus;
import com.ssafy.backend.enums.TransactionType;
import com.ssafy.backend.repository.*;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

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
    private final IPFSService  ipfsService;
    private final EntityManager em;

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

        Timestamp now = Timestamp.valueOf(LocalDateTime.now());
        Timestamp expiredAt = Timestamp.valueOf(LocalDateTime.now().plusDays(request.duration()));

        Card card = cardRepository.findById(nft.getCardId());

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

            List<NFT> nfts = nftRepository.findByCardId(request.cardId().longValue());
            if (nfts.isEmpty()) return List.of();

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
                        o.getCreatedAt(),
                        o.getExpiredAt()

                ));
            }

        }
        return result;
    }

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

        Timestamp now = Timestamp.valueOf(LocalDateTime.now());
        offer.setStatus(OfferStatus.ACCEPTED);

        if (offer.getNft() != null) {
            NFT nft = offer.getNft();
            nft.setOwnerId(offer.getBuyer().getId());
            nftRepository.save(nft);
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
                "OFFER",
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
        offer.setStatus(OfferStatus.DECLINED);
        offer.setRejectedAt(now);

        Offer saved = offerRepository.save(offer);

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
}
