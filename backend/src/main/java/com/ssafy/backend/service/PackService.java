    package com.ssafy.backend.service;

    import com.ssafy.backend.domain.Card;
    import com.ssafy.backend.domain.Pack;
    import com.ssafy.backend.domain.PackComposition;
    import com.ssafy.backend.dto.PackDtos;
    import com.ssafy.backend.enums.PackStatus;
    import com.ssafy.backend.repository.CardRepository;
    import com.ssafy.backend.repository.PackRepository;
    import com.ssafy.backend.s3.S3StorageService;
    import com.ssafy.backend.s3.S3UrlService;
    import io.micrometer.common.lang.Nullable;
    import jakarta.persistence.EntityNotFoundException;
    import jakarta.transaction.Transactional;
    import lombok.RequiredArgsConstructor;
    import org.springframework.stereotype.Service;
    import org.springframework.web.multipart.MultipartFile;

    import java.io.IOException;
    import java.sql.Timestamp;
    import java.time.Duration;
    import java.time.Instant;
    import java.util.ArrayList;

    @Service
    @RequiredArgsConstructor
    public class PackService {
        private final PackRepository packRepository;
        private final CardRepository cardRepository;
        private final S3StorageService s3Storage;
        private final S3UrlService s3Url;

        @Transactional
        public PackDtos.PackResponse create(PackDtos.CreatePackRequest req,
                                            @Nullable MultipartFile coverImage) throws IOException {

            if (req.price() == null) throw new IllegalArgumentException("price required");
            if (req.providerId() == null) throw new IllegalArgumentException("providerId required");
            if (req.title() == null || req.title().isBlank()) throw new IllegalArgumentException("name required");

            var compReqList = req.composition();
            if (compReqList == null || compReqList.isEmpty()) throw new IllegalArgumentException("composition required");


            String coverBucket = null;
            String coverKey = null;
            if (coverImage != null && !coverImage.isEmpty()) {
                var ref = s3Storage.uploadProfileImage(coverImage);
                coverBucket = ref.bucket();
                coverKey = ref.key();
            }

            Pack pack = Pack.builder()
                    .title(req.title())
                    .price(req.price())
                    .slots(3)
                    .currentQuantity(req.quantity())
                    .quantity(req.quantity())
                    .description(req.description())
                    .coverImageBucket(coverBucket)
                    .coverImageKey(coverKey)
                    .startsAt(req.startsAt())
                    .endsAt(req.endsAt())
                    .perWalletLimit(req.perWalletLimit())
                    .perPackLimit(req.perPackLimit())
                    .providerId(req.providerId())
                    .build();

            var items = new ArrayList<PackComposition>(compReqList.size());
            for (var it : compReqList) {
                Card card = cardRepository.findById(it.cardId())
                        .orElseThrow(() -> new EntityNotFoundException("Card not found: " + it.cardId()));
                items.add(PackComposition.builder()
                        .pack(pack)
                        .card(card)
                        .quantity(req.quantity()/compReqList.size())
                        .currentQuantity(req.quantity()/compReqList.size())
                        .probability(1.00/compReqList.size())
                        .build());
            }
            pack.getCompositionItems().addAll(items);

            Pack saved = packRepository.save(pack);

            var compDto = saved.getCompositionItems().stream()
                    .map(pc -> new PackDtos.PackResponse.PackCompositionItem(
                            pc.getId(), pc.getCard().getId(), pc.getQuantity(), pc.getCurrentQuantity(), pc.getProbability()
                    )).toList();

            String presigned = s3Url.presignedGet(saved.getCoverImageBucket(), saved.getCoverImageKey(), Duration.ofMinutes(30));

            var status = deriveStatus(saved.getStartsAt(), saved.getEndsAt(), saved.getCurrentQuantity());

            return new PackDtos.PackResponse(
                    saved.getId(),
                    saved.getTitle(),
                    saved.getPrice(),
                    saved.getSlots(),
                    saved.getCurrentQuantity(),
                    saved.getQuantity(),
                    saved.getDescription(),
                    presigned,
                    status,
                    saved.getStartsAt(),
                    saved.getEndsAt(),
                    saved.getPerWalletLimit(),
                    saved.getPerPackLimit(),
                    saved.getProviderId(),
                    saved.getCreatedAt(),
                    compDto
            );
        }

        @Transactional
        public PackDtos.PackListResponse getPacks(String status, Integer limit) {
            String s = (status == null || status.isBlank()) ? "public" : status.toLowerCase();
            int l = (limit == null || limit <= 0 || limit > 100) ? 10 : limit;

            Timestamp now = Timestamp.from(Instant.now());
            var rows = packRepository.findPacksByStatus(s, now, l);

            var items = rows.stream().map(r -> {
                String signed = s3Url.presignedGet(r.getCoverImageBucket(), r.getCoverImageKey(), Duration.ofMinutes(30));
                return new PackDtos.PackListResponse.Item(
                        r.getPackId(),
                        r.getTitle(),
                        r.getProviderName(),
                        r.getPrice(),
                        r.getStartsAt(),
                        r.getEndsAt(),
                        r.getCurrentQuantity(),
                        r.getQuantity(),
                        signed,
                        PackStatus.valueOf(r.getStatus())
                );
            }).toList();

            return new PackDtos.PackListResponse(items);
        }

        @Transactional
        public PackDtos.PackDetailResponse getPackDetail(Integer packId) {
            Timestamp now = Timestamp.from(Instant.now());
            var h = packRepository.findPackHeader(packId, now)
                    .orElseThrow(() -> new EntityNotFoundException("Pack not found: " + packId));

            var comp = packRepository.findComposition(packId).stream()
                    .map(r -> new PackDtos.PackDetailResponse.CompositionItem(
                            r.getCardId(),
                            r.getCardTitle(),
                            r.getArtistName(),
                            s3Url.presignedGet(
                                    r.getCardCoverImageBucket(),
                                    r.getCardCoverImageKey(),
                                    java.time.Duration.ofMinutes(30)
                            ),
                            r.getQuantity(),
                            r.getCurrentQuantity()
                    )).toList();

            String signed = s3Url.presignedGet(h.getCoverImageBucket(), h.getCoverImageKey(), java.time.Duration.ofMinutes(30));

            var header = new PackDtos.PackDetailResponse.PackHeader(
                    h.getPackId(),
                    h.getTitle(),
                    h.getDescription(),
                    h.getProviderName(),
                    h.getPurchaseLimit(),
                    h.getPrice(),
                    h.getStartsAt(),
                    h.getEndsAt(),
                    h.getCurrentQuantity(),
                    h.getQuantity(),
                    signed,
                    PackStatus.valueOf(h.getStatus())
            );

            return new PackDtos.PackDetailResponse(header, comp, new PackDtos.PackDetailResponse.Orders(java.util.List.of()));
        }

        private PackStatus deriveStatus(Timestamp startsAt, Timestamp endsAt, int remainingQuantity) {
            Instant now = Instant.now();
            if (startsAt != null && startsAt.toInstant().isAfter(now)) return PackStatus.UPCOMING;
            if (endsAt != null && !endsAt.toInstant().isAfter(now))   return PackStatus.ENDED;
            if (remainingQuantity <= 0)                                return PackStatus.SOLD_OUT;
            return PackStatus.PUBLIC;
        }
    }
