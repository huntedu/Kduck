    package com.ssafy.backend.service;

    import com.ssafy.backend.IPFS.IPFSService;
    import com.ssafy.backend.domain.Card;
    import com.ssafy.backend.domain.Pack;
    import com.ssafy.backend.dto.PackDtos;
    import com.ssafy.backend.dto.PackOrderDtos;
    import com.ssafy.backend.enums.PackStatus;
    import com.ssafy.backend.repository.CardRepository;
    import com.ssafy.backend.repository.PackOrderRepository;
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
    import java.time.LocalDateTime;
    import java.util.HashMap;
    import java.util.List;
    import java.util.Map;
    import java.util.stream.Collectors;

    @Service
    @RequiredArgsConstructor
    public class PackService {
        private final PackRepository packRepository;
        private final CardRepository cardRepository;
        private final PackOrderRepository orderRepository;
        private final IPFSService ipfsService;
        private final S3StorageService s3Storage;
        private final S3UrlService s3Url;

        @Transactional
        public PackDtos.PackResponse create(PackDtos.CreatePackRequest req,
                                            @Nullable MultipartFile coverImage) throws IOException {
            if (req.price() == null) throw new IllegalArgumentException("price required");
            if (req.providerId() == null) throw new IllegalArgumentException("providerId required");
            if (req.title() == null || req.title().isBlank()) throw new IllegalArgumentException("name required");
            if (req.composition() == null || req.composition().isEmpty()) throw new IllegalArgumentException("composition required");

            String coverBucket = null, coverKey = null;
            if (coverImage != null && !coverImage.isEmpty()) {
                S3StorageService.S3Ref ref = s3Storage.uploadProfileImage(coverImage);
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
            final int base  = Math.floorDiv(pack.getQuantity(), kinds)*3;
            final int rem   = pack.getQuantity() % kinds;

            int idx = 0;
            for (PackDtos.CreatePackRequest.CompositionItem it : req.composition()) {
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
            if (totalCardRemain != pack.getQuantity()*3) {
                throw new IllegalStateException(
                        "CARD_STOCK_MISMATCH: expected " + pack.getQuantity() + " but was " + totalCardRemain);
            }

            Pack saved = packRepository.save(pack);

            List<PackDtos.PackResponse.CardItem> compDto = saved.getCompositionItems().stream()
                    .map(c -> new PackDtos.PackResponse.CardItem(
                            c.getId(),
                            c.getQuantity(),
                            c.getCurrentQuantity()
                    )).toList();

            String presigned = s3Url.presignedGet(
                    saved.getCoverImageBucket(), saved.getCoverImageKey(), Duration.ofMinutes(30));
            PackStatus status = deriveStatus(saved.getStartsAt(), saved.getEndsAt(), saved.getCurrentQuantity());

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

            List<PackRepository.PackListProjection> rows = packRepository.findPacksByStatus(s, l);



            List<PackDtos.PackListResponse.Item> items = rows.stream().map(r -> {
                String signed = s3Url.presignedGet(r.getCoverImageBucket(), r.getCoverImageKey(), Duration.ofMinutes(30));
                PackStatus derived = deriveStatus(r.getStartsAt(), r.getEndsAt(), r.getCurrentQuantity());

                return new PackDtos.PackListResponse.Item(
                        r.getPackId(),
                        r.getTitle(),
                        r.getProviderName(),
                        r.getPrice(),
                        r.getStartsAt(),
                        r.getEndsAt(),
                        r.getCurrentQuantity(),
                        r.getQuantity(),
                        r.getPerWalletLimit(),
                        r.getPerPackLimit(),
                        signed,
                        derived
                );
            }).toList();

            return new PackDtos.PackListResponse(items);
        }

        @Transactional
        public PackDtos.PackDetailResponse getPackDetail(Integer packId) {
            PackRepository.PackHeaderProjection h = packRepository.findPackHeader(packId)
                    .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Pack not found: " + packId));

            List<PackDtos.PackDetailResponse.CompositionItem> comp = packRepository.findComposition(packId).stream()
                    .map(r -> new PackDtos.PackDetailResponse.CompositionItem(
                            r.getCardId(),
                            r.getCardTitle(),
                            r.getArtistName(),
                            ipfsService.toIpfsUrl(r.getimgCid(), r.getimgFilename()),
                            r.getQuantity(),
                            r.getCurrentQuantity()
                    )).toList();

            String signed = s3Url.presignedGet(h.getCoverImageBucket(), h.getCoverImageKey(), Duration.ofMinutes(30));
            PackStatus derivedHeaderStatus = deriveStatus(h.getStartsAt(), h.getEndsAt(), h.getCurrentQuantity());

            PackDtos.PackDetailResponse.PackHeader header = new PackDtos.PackDetailResponse.PackHeader(
                    h.getPackId(), h.getTitle(), h.getDescription(), h.getProviderName(),
                    h.getPurchaseLimit(), h.getPackLimit(), h.getPrice(), h.getStartsAt(), h.getEndsAt(),
                    h.getCurrentQuantity(), h.getQuantity(), signed,
                    derivedHeaderStatus
            );

            List<PackOrderRepository.OrderRow> rows = orderRepository.findOrderRowsByPackId(Long.valueOf(packId));
            Map<Long, List<PackOrderRepository.OrderRow>> groupedByOrder =
                    rows.stream().collect(Collectors.groupingBy(PackOrderRepository.OrderRow::getOrderId));

            Map<Integer, String> cardNameCache = new HashMap<>();

            List<PackDtos.PackDetailResponse.Orders.OrderItem> orderItems =
                    groupedByOrder.values().stream()
                            .sorted((list1, list2) -> {
                                LocalDateTime t1 = list1.get(0).getPurchasedAt();
                                LocalDateTime t2 = list2.get(0).getPurchasedAt();
                                return t2.compareTo(t1);
                            })
                            .map(list -> {
                                var first = list.get(0);

                                String buyerProfileUrl = null;
                                if (first.getBuyerProfileImageBucket() != null && first.getBuyerProfileImageKey() != null) {
                                    buyerProfileUrl = s3Url.presignedGet(
                                            first.getBuyerProfileImageBucket(),
                                            first.getBuyerProfileImageKey(),
                                            Duration.ofMinutes(30)
                                    );
                                }

                                List<String> nftSerials = list.stream()

                                        .map(r -> {
                                            String cardName = cardNameCache.computeIfAbsent(
                                                    Math.toIntExact(r.getCardId()),
                                                    id -> cardRepository.getCardNameById(id.longValue())
                                            );
                                            return cardName + "#" + r.getNftSerialNum();
                                        })
                                        .toList();

                                Timestamp purchasedAt = first.getPurchasedAt() != null
                                        ? Timestamp.valueOf(first.getPurchasedAt())
                                        : null;

                                return new PackDtos.PackDetailResponse.Orders.OrderItem(
                                        first.getOrderId().intValue(),
                                        first.getBuyerId(),
                                        first.getBuyerName(),
                                        buyerProfileUrl,
                                        nftSerials,
                                        purchasedAt
                                );
                            })
                            .toList();


            PackDtos.PackDetailResponse.Orders orders =
                    new PackDtos.PackDetailResponse.Orders(orderItems);

            return new PackDtos.PackDetailResponse(header, comp, orders);
        }

        private com.ssafy.backend.enums.PackStatus deriveStatus(
                java.sql.Timestamp startsAt, java.sql.Timestamp endsAt, int remainingQuantity) {
            Instant now = java.time.Instant.now();
            if (startsAt != null && startsAt.toInstant().isAfter(now)) return com.ssafy.backend.enums.PackStatus.UPCOMING;
            if (endsAt != null && !endsAt.toInstant().isAfter(now))   return com.ssafy.backend.enums.PackStatus.ENDED;
            if (remainingQuantity <= 0)                                return com.ssafy.backend.enums.PackStatus.SOLD_OUT;
            return com.ssafy.backend.enums.PackStatus.PUBLIC;
        }

        @Transactional
        public PackOrderDtos.PackRemainingCountResponse getRemainingCount(Integer userId, Integer packId) {
            Pack pack = packRepository.findById(packId)
                    .orElseThrow(() -> new EntityNotFoundException("PACK_NOT_FOUND"));

            Integer limit = pack.getPerWalletLimit(); // null == unlimited

            int purchased = orderRepository.countByPackIdAndBuyerId(pack.getId().longValue(), userId);

            if (limit == null) {
                return new PackOrderDtos.PackRemainingCountResponse(
                        packId, userId, null, purchased, null
                );
            }

            long remaining = Math.max(0, (long)limit - purchased);

            return new PackOrderDtos.PackRemainingCountResponse(
                    packId, userId, limit, purchased, (int) remaining
            );
        }
    }
