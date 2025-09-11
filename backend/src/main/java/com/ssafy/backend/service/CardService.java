package com.ssafy.backend.service;

import com.ssafy.backend.domain.Card;
import com.ssafy.backend.dto.CardDtos;
import com.ssafy.backend.repository.CardRepository;
import com.ssafy.backend.s3.S3StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class CardService {
    private final CardRepository cardRepository;
    private final S3StorageService s3Storage;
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

        return new CardDtos.CardResponse(
                saved.getId(),
                saved.getTitle(),
                saved.getDescription(),
                saved.getAuthorName(),
                saved.getAuthorId(),
                saved.getPrice(),
                saved.getQuantity(),
                saved.getCurrentQuantity(),
                saved.getCreatedAt()
        );
    }
}
