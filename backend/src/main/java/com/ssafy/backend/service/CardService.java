package com.ssafy.backend.service;

import com.ssafy.backend.domain.Card;
import com.ssafy.backend.dto.CardDtos;
import com.ssafy.backend.repository.CardRepository;
import com.ssafy.backend.repository.PackCompositionRepository;
import com.ssafy.backend.s3.S3StorageService;
import com.ssafy.backend.s3.S3UrlService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CardService {
    private final CardRepository cardRepository;
    private final PackCompositionRepository pcRepository;
    private final S3StorageService s3Storage;
    private final S3UrlService s3Url;
    public CardDtos.CardResponse create(CardDtos.CreateCardRequest meta,
                                        MultipartFile coverImage,
                                        MultipartFile video) throws Exception {

        var imageRef = (coverImage != null && !coverImage.isEmpty())
                ? s3Storage.uploadProfileImage(coverImage)
                : null;

        var videoUp = (video != null && !video.isEmpty())
                ? s3Storage.uploadCardVideo(video)
                : null;

        Card card = Card.builder()
                .title(meta.title())
                .description(meta.description())
                .authorName(meta.authorName())
                .authorId(meta.authorId())
                .price(meta.price())
                .quantity(meta.quantity())
                .currentQuantity(meta.quantity())
                .coverImageBucket(imageRef != null ? imageRef.bucket() : null)
                .coverImageKey(imageRef != null ? imageRef.key() : null)
                .videoBucket(videoUp != null ? videoUp.ref().bucket() : null)
                .videoKey(videoUp != null ? videoUp.ref().key() : null)
                .videoSha256(videoUp != null ? videoUp.sha256() : null)
                .build();

        Card saved = cardRepository.save(card);
        String presigned = s3Url.presignedGet(saved.getCoverImageBucket(), saved.getCoverImageKey(), Duration.ofMinutes(30));
        String video_presigned = s3Url.presignedGet(saved.getVideoBucket(), saved.getVideoKey(), Duration.ofMinutes(30));
        return new CardDtos.CardResponse(
                saved.getId(),
                saved.getTitle(),
                saved.getDescription(),
                saved.getAuthorName(),
                saved.getAuthorId(),
                saved.getPrice(),
                saved.getQuantity(),
                saved.getCurrentQuantity(),
                presigned,
                video_presigned,
                saved.getCreatedAt()
        );
    }

    public List<CardDtos.CardResponse> getCards() {
        List<Card> cards = cardRepository.findAll();
        List<CardDtos.CardResponse> cardDtos = new ArrayList<>();


        cards.forEach(card -> {
            String presigned = s3Url.presignedGet(card.getCoverImageBucket(), card.getCoverImageKey(), Duration.ofMinutes(30));
            String video_presigned = s3Url.presignedGet(card.getVideoBucket(), card.getVideoKey(), Duration.ofMinutes(30));

            cardDtos.add(new CardDtos.CardResponse(
                    card.getId(),
                    card.getTitle(),
                    card.getDescription(),
                    card.getAuthorName(),
                    card.getAuthorId(),
                    card.getPrice(),
                    card.getQuantity(),
                    card.getCurrentQuantity(),
                    presigned,
                    video_presigned,
                    card.getCreatedAt()
            ));
        });

        return cardDtos;
    }

    public CardDtos.CardResponse getCardById(Integer cardId) {
        Card card = cardRepository.findById(cardId).orElse(null);
        String presigned = s3Url.presignedGet(card.getCoverImageBucket(), card.getCoverImageKey(), Duration.ofMinutes(30));
        String video_presigned = s3Url.presignedGet(card.getVideoBucket(), card.getVideoKey(), Duration.ofMinutes(30));

        return new CardDtos.CardResponse(
                card.getId(),
                card.getTitle(),
                card.getDescription(),
                card.getAuthorName(),
                card.getAuthorId(),
                card.getPrice(),
                card.getQuantity(),
                card.getCurrentQuantity(),
                presigned,
                video_presigned,
                card.getCreatedAt()
        );
    }

    public void deleteCardById(Integer cardId) throws Exception {
        if (pcRepository.existsByCard_Id(cardId)) {
            throw new IllegalStateException("이 카드는 팩 구성에서 사용 중이라 삭제할 수 없습니다.");
        }
        cardRepository.deleteById(cardId);
    }
}
