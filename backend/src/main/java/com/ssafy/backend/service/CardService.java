package com.ssafy.backend.service;

import com.ssafy.backend.domain.Card;
import com.ssafy.backend.dto.CardDtos;
import com.ssafy.backend.repository.CardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CardService {
    private final CardRepository cardRepository;

    public CardDtos.CardResponse create(CardDtos.CreateCardRequest req) {

        Card card = Card.builder()
                .title(req.title())
                .description(req.description())
                .authorName(req.authorName())
                .authorId(req.authorId())
                .price(req.price())
                .quantity(req.quantity())
                .currentQuantity(req.quantity())
                .coverImageUrl(req.coverImageUrl())
                .build();

        Card saved = cardRepository.save(card);

        return new CardDtos.CardResponse(
                saved.getId(),
                saved.getTitle(),
                saved.getDescription(),
                saved.getAuthorName(),
                saved.getAuthorId(),
                saved.getPrice(),
                saved.getQuantity(),
                saved.getCurrentQuantity(),
                saved.getCoverImageUrl(),
                saved.getCreatedAt()
        );
    }
}
