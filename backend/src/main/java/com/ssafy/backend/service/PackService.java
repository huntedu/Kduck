    package com.ssafy.backend.service;

    import com.ssafy.backend.domain.Card;
    import com.ssafy.backend.domain.Pack;
    import com.ssafy.backend.dto.PackDtos;
    import com.ssafy.backend.enums.PackStatus;
    import com.ssafy.backend.repository.CardRepository;
    import com.ssafy.backend.repository.PackRepository;
    import com.ssafy.backend.s3.S3StorageService;
    import com.ssafy.backend.s3.S3UrlService;
    import io.micrometer.common.lang.Nullable;
    import jakarta.transaction.Transactional;
    import lombok.RequiredArgsConstructor;
    import org.springframework.beans.factory.annotation.Value;
    import org.springframework.stereotype.Service;
    import org.springframework.web.multipart.MultipartFile;

    import java.io.IOException;
    import java.sql.Timestamp;
    import java.time.Duration;
    import java.time.Instant;

    @Service
    @RequiredArgsConstructor
    public class PackService {
        private final PackRepository packRepository;
        private final CardRepository cardRepository;
        private final S3StorageService s3Storage;
        private final S3UrlService s3Url;

        @Value("${ipfs.gatewayBase:https://w3s.link/ipfs}")
        private String ipfsGatewayBase;

        // --------- CID -> URL (path 스타일) ----------
        private String toIpfsUrl(String cid) {
            if (cid == null || cid.isBlank()) return null;
            String base = ipfsGatewayBase.endsWith("/")
                    ? ipfsGatewayBase.substring(0, ipfsGatewayBase.length() - 1)
                    : ipfsGatewayBase;
            return base + "/" + cid;
        }

        // filename까지 붙이는 버전 (디렉터리 CID + 파일명)
        private String toIpfsUrl(String cid, String filename) {
            if (cid == null || cid.isBlank()) return null;
            String url = toIpfsUrl(cid);
            if (filename == null || filename.isBlank()) return url; // 파일 CID면 filename 없이도 재생 가능
            // 앞의 슬래시 제거
            String fname = filename.startsWith("/") ? filename.substring(1) : filename;
            return url + "/" + fname;
        }

        @Transactional
        public PackDtos.PackResponse create(PackDtos.CreatePackRequest req,
                                            @Nullable MultipartFile coverImage) throws IOException {
            if (req.price() == null) throw new IllegalArgumentException("price required");
            if (req.providerId() == null) throw new IllegalArgumentException("providerId required");
            if (req.title() == null || req.title().isBlank()) throw new IllegalArgumentException("name required");
            if (req.composition() == null || req.composition().isEmpty()) throw new IllegalArgumentException("composition required");

            String coverBucket = null, coverKey = null;
            if (coverImage != null && !coverImage.isEmpty()) {
                var ref = s3Storage.uploadProfileImage(coverImage);
                coverBucket = ref.bucket();
                coverKey = ref.key();
            }

            Pack pack = Pack.builder()
                    .title(req.title())
                    .price(req.price())
                    .slots(3) // 필요 시 요청/설정값으로 대체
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

            // 카드 수량 분배: 팩 개수 / 카드 종류 수 (나머지는 앞에서부터 +1), current = total
            final int kinds = req.composition().size();
            final int base  = Math.floorDiv(pack.getQuantity(), kinds);
            final int rem   = pack.getQuantity() % kinds;

            int idx = 0;
            for (var it : req.composition()) {
                Card card = cardRepository.findById(it.cardId())
                        .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Card not found: " + it.cardId()));
                if (card.getPack() != null) {
                    throw new IllegalStateException("Card already assigned to another pack: " + it.cardId());
                }

                int assignedQty = base + (idx < rem ? 1 : 0);
                card.setQuantity(assignedQty);
                card.setCurrentQuantity(assignedQty);

                // 양방향 세팅
                pack.addCard(card);
                idx++;
            }

            // 총 카드 재고 합 검증(= 팩 개수)
            int totalCardRemain = pack.getCompositionItems().stream()
                    .mapToInt(c -> c.getCurrentQuantity() != null ? c.getCurrentQuantity() : 0)
                    .sum();
            if (totalCardRemain != pack.getQuantity()) {
                throw new IllegalStateException(
                        "CARD_STOCK_MISMATCH: expected " + pack.getQuantity() + " but was " + totalCardRemain);
            }

            Pack saved = packRepository.save(pack);

            var compDto = saved.getCompositionItems().stream()
                    .map(c -> new PackDtos.PackResponse.CardItem(
                            c.getId(),
                            c.getQuantity(),
                            c.getCurrentQuantity()
                    )).toList();

            String presigned = s3Url.presignedGet(
                    saved.getCoverImageBucket(), saved.getCoverImageKey(), Duration.ofMinutes(30));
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
            var now = java.sql.Timestamp.from(java.time.Instant.now());
            var h = packRepository.findPackHeader(packId, now)
                    .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Pack not found: " + packId));

            var comp = packRepository.findComposition(packId).stream()
                    .map(r -> new PackDtos.PackDetailResponse.CompositionItem(
                            r.getCardId(),
                            r.getCardTitle(),
                            r.getArtistName(),
                            toIpfsUrl(
                                    r.getCardImgCid(),
                                    r.getCardImgFilename()
                            ),
                            r.getQuantity(),
                            r.getCurrentQuantity()
                    )).toList();

            String signed = s3Url.presignedGet(h.getCoverImageBucket(), h.getCoverImageKey(), Duration.ofMinutes(30));

            var header = new PackDtos.PackDetailResponse.PackHeader(
                    h.getPackId(), h.getTitle(), h.getDescription(), h.getProviderName(),
                    h.getPurchaseLimit(), h.getPrice(), h.getStartsAt(), h.getEndsAt(),
                    h.getCurrentQuantity(), h.getQuantity(), signed,
                    com.ssafy.backend.enums.PackStatus.valueOf(h.getStatus())
            );

            return new PackDtos.PackDetailResponse(header, comp,
                    new PackDtos.PackDetailResponse.Orders(java.util.List.of()));
        }

        private com.ssafy.backend.enums.PackStatus deriveStatus(
                java.sql.Timestamp startsAt, java.sql.Timestamp endsAt, int remainingQuantity) {
            var now = java.time.Instant.now();
            if (startsAt != null && startsAt.toInstant().isAfter(now)) return com.ssafy.backend.enums.PackStatus.UPCOMING;
            if (endsAt != null && !endsAt.toInstant().isAfter(now))   return com.ssafy.backend.enums.PackStatus.ENDED;
            if (remainingQuantity <= 0)                                return com.ssafy.backend.enums.PackStatus.SOLD_OUT;
            return com.ssafy.backend.enums.PackStatus.PUBLIC;
        }
    }
