package com.ssafy.backend.service;

import com.ssafy.backend.domain.Card;
import com.ssafy.backend.domain.Pack;
import com.ssafy.backend.domain.PackComposition;
import com.ssafy.backend.dto.PackDtos;
import com.ssafy.backend.repository.CardRepository;
import com.ssafy.backend.repository.PackRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class PackService {
    private final PackRepository packRepository;
    private final CardRepository cardRepository;

    @Transactional
    public PackDtos.PackResponse create(PackDtos.CreatePackRequest req) {
        if (req.price() == null) throw new IllegalArgumentException("price required");
        if (req.slots() == null) throw new IllegalArgumentException("slots required");
        if (req.providerId() == null) throw new IllegalArgumentException("providerId required");

        Pack pack = Pack.builder()
                .price(req.price())
                .slots(req.slots())
                .description(req.description())
                .coverImageUrl(req.coverImageUrl())
                .startsAt(req.startsAt())
                .endsAt(req.endsAt())
                .perWalletLimit(req.perWalletLimit())
                .providerId(req.providerId())
                .build();

        var items = new ArrayList<PackComposition>();
        if (req.composition() != null) {
            for (var it : req.composition()) {
                if (it.cardId() == null) throw new IllegalArgumentException("composition.cardId required");
                if (it.quantity() == null) throw new IllegalArgumentException("composition.quantity required");

                Card card = cardRepository.findById(it.cardId())
                        .orElseThrow(() -> new EntityNotFoundException("Card not found: " + it.cardId()));

                var pc = PackComposition.builder()
                        .pack(pack)
                        .card(card)
                        .quantity(it.quantity())
                        .currentQuantity(it.quantity())
                        .probability(it.probability())
                        .build();
                items.add(pc);
            }
        }
        pack.getCompositionItems().addAll(items);

        Pack saved = packRepository.save(pack);

        var compDto = saved.getCompositionItems().stream()
                .map(pc -> new PackDtos.PackResponse.PackCompositionItem(
                        pc.getId(),
                        pc.getCard().getId(),
                        pc.getQuantity(),
                        pc.getCurrentQuantity(),
                        pc.getProbability()
                ))
                .toList();

        return new PackDtos.PackResponse(
                saved.getId(),
                saved.getPrice(),
                saved.getSlots(),
                saved.getDescription(),
                saved.getCoverImageUrl(),
                saved.getStartsAt(),
                saved.getEndsAt(),
                saved.getPerWalletLimit(),
                saved.getProviderId(),
                saved.getCreatedAt(),
                compDto
        );
    }
}
