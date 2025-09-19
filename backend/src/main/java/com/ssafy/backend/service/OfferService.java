package com.ssafy.backend.service;

import com.ssafy.backend.domain.Card;
import com.ssafy.backend.domain.NFT;
import com.ssafy.backend.domain.Offer;
import com.ssafy.backend.domain.User;
import com.ssafy.backend.dto.OfferDtos;
import com.ssafy.backend.enums.OfferStatus;
import com.ssafy.backend.repository.CardRepository;
import com.ssafy.backend.repository.NftRepository;
import com.ssafy.backend.repository.OfferRepository;
import com.ssafy.backend.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OfferService {
    private final OfferRepository offerRepository;
    private final UserRepository userRepository;
    private final NftRepository nftRepository;
    private final CardRepository cardRepository;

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

        Offer offer = Offer.builder()
                .price(request.price())
                .status(OfferStatus.PENDING)
                .createdAt(now)
                .expiredAt(expiredAt)
                .seller(seller)
                .buyer(buyer)
                .nft(nft)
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
                null
        );
    }

    public List<OfferDtos.OfferResponse> createCardOffer(OfferDtos.CreateCardOfferRequest request) {
        User buyer = userRepository.findById(request.userId())
                .orElseThrow(() -> new IllegalArgumentException("buyer not found"));

        Card card = cardRepository.findById(request.cardId())
                .orElseThrow(() -> new IllegalArgumentException("card not found"));

        List<Integer> ownerIds =
                nftRepository.findDistinctOwnerIdsByCardId(request.cardId());

        ownerIds.removeIf(id -> id.equals(buyer.getId()));

        Timestamp now = Timestamp.valueOf(LocalDateTime.now());
        Timestamp expiredAt = Timestamp.valueOf(LocalDateTime.now().plusDays(request.duration()));

        List<Offer> toSave = new java.util.ArrayList<>();

        for (Integer ownerId : ownerIds) {
            boolean exists = offerRepository.existsPendingCardOffer(
                    buyer.getId(), request.cardId(), request.price()
            );
            if (exists) continue;
            User seller = userRepository.findById(ownerId)
                    .orElseThrow(() -> new IllegalArgumentException("buyer not found"));
            Offer offer = Offer.builder()
                    .price(request.price())
                    .status(OfferStatus.PENDING)
                    .createdAt(now)
                    .canceledAt(null)
                    .rejectedAt(null)
                    .expiredAt(expiredAt)
                    .seller(seller)
                    .buyer(buyer)
                    .nft(null)
                    .card(card)
                    .build();

            toSave.add(offer);
        }

        List<Offer> saved = offerRepository.saveAll(toSave);

        return saved.stream().map(o ->
                new OfferDtos.OfferResponse(
                        o.getId(),
                        "CARD",
                        request.price(),
                        o.getStatus(),
                        o.getCreatedAt(),
                        o.getCreatedAt(),
                        null,
                        o.getCanceledAt(),
                        o.getExpiredAt(),
                        o.getSeller().getId(),
                        o.getBuyer().getId(),
                        null,
                        request.cardId().longValue()
                )
        ).toList();
    }
}
