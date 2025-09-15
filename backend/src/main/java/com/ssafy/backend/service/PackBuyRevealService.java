package com.ssafy.backend.service;

import com.ssafy.backend.blockchain.Minting;
import com.ssafy.backend.domain.*;
import com.ssafy.backend.enums.PackOrderStatus;
import com.ssafy.backend.repository.*;
import com.ssafy.backend.dto.PackPurchaseDtos.BuyRevealRequest;
import com.ssafy.backend.dto.PackOrderDtos.BuyRevealResponse;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.web3j.crypto.Hash;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class PackBuyRevealService {

    private final PackRepository packRepo;
    private final SoboruWalletRepository soboruWalletRepo;
    private final UserRepository usersRepo; 
    private final PackOrderRepository orderRepo;
    private final PackCompositionRepository compRepo;
    private final PackRevealRepository revealRepo;
    private final PackRevealItemRepository revealItemRepo;
    private final NftRepository nftRepo;
    private final Minting minting;

    @Transactional
    public BuyRevealResponse buyAndReveal(Integer userId, Integer packId, BuyRevealRequest req) {

        final int qty = req.quantity();
        final String idemKey = req.idempotencyKey();

        // 0) 멱등키 체크: 기존 주문/리빌 있으면 그대로 반환
        Optional<PackOrder> existing = orderRepo.findByIdempotencyKey(idemKey);
        if (existing.isPresent()) {
            PackOrder o = existing.get();
            PackReveal reveal = revealRepo.findAllByPackOrder_Id(o.getId())
                    .orElseThrow(() -> new IllegalStateException("ORDER_EXISTS_BUT_REVEAL_MISSING"));

            var items = revealItemRepo.findAllByPackReveal_Id(reveal.getId())
                    .stream()
                    .map(it -> new BuyRevealResponse.RevealedCard(it.getCardId(), it.getNft().getId()))
                    .toList();

            return new BuyRevealResponse(
                    o.getId(), o.getPackId(), o.getBuyerId(),
                    o.getQuantity(), o.getUnitPrice(), o.getTotalPrice(),
                    o.getCreatedAt(), reveal.getOpenedAt(), items
            );
        }

        // 1) Pack / Wallet 잠금
        Pack pack = packRepo.findByIdForUpdate(packId.intValue())
                .orElseThrow(() -> new EntityNotFoundException("PACK_NOT_FOUND"));
        SoboruWallets wallet = soboruWalletRepo.findByUserIdForUpdate(userId.intValue())
                .orElseThrow(() -> new EntityNotFoundException("WALLET_NOT_FOUND"));

        // 2) 기간/재고/한도/잔액 검증
        // 엔티티가 Timestamp 타입이므로 now 도 Timestamp 로 맞춘다.
        Timestamp nowTs = Timestamp.from(Instant.now());

        if (pack.getStartsAt() != null && nowTs.before(pack.getStartsAt())) {
            throw new IllegalStateException("PACK_UPCOMING");
        }
        // "종료됨" 판단: now >= endsAt  →  !now.before(endsAt)
        if (pack.getEndsAt() != null && !nowTs.before(pack.getEndsAt())) {
            throw new IllegalStateException("PACK_ENDED");
        }

        Integer packRemain = pack.getCurrentQuantity() == null ? pack.getQuantity() : pack.getCurrentQuantity();
        if (packRemain == null || packRemain < qty) {
            throw new IllegalStateException("OUT_OF_STOCK");
        }

        // 1회 한도 (perWalletLimit 이 Integer 라 가정)
        if (pack.getPerPackLimit() != null && qty > pack.getPerPackLimit()) {
            throw new IllegalStateException("OVER_ONCE_LIMIT");
        }

        // 누적 한도 — sumPaidQuantityByBuyer 가 int 반환
        int userPaid = orderRepo.sumPaidQuantityByBuyer(pack.getId(), userId);
        if (pack.getPerWalletLimit() != null && userPaid + qty > pack.getPerWalletLimit()) {
            throw new IllegalStateException("OVER_TOTAL_LIMIT");
        }

        // 가격/잔액 계산 — 엔티티 price 가 Integer 이므로 BigDecimal 로 변환
        BigDecimal unit = BigDecimal.valueOf(
                pack.getPrice() == null ? 0L : pack.getPrice().longValue()
        );
        BigDecimal total = unit.multiply(BigDecimal.valueOf(qty));

        if (wallet.getBalance().compareTo(total) < 0) {
            throw new IllegalStateException("INSUFFICIENT_BALANCE");
        }

        // 3) 잔액 차감 + 주문 생성(PAID)
        wallet.setBalance(wallet.getBalance().subtract(total));
        soboruWalletRepo.save(wallet);

        pack.setCurrentQuantity(packRemain - qty);
        packRepo.save(pack);

        // PackOrder 엔티티의 createdAt/paidAt 이 LocalDateTime 이라면 변환해서 넣어준다.
        LocalDateTime nowLdt = nowTs.toLocalDateTime();

        PackOrder order = PackOrder.builder()
                .unitPrice(unit)
                .quantity(qty)
                .totalPrice(total)
                .status(PackOrderStatus.PAID)
                .createdAt(nowLdt)
                .paidAt(nowLdt)
                .packId(pack.getId().longValue())
                .buyerId(userId)
                .idempotencyKey(idemKey)
                .build();
        order = orderRepo.save(order);

        // 3.5) 리빌/아이템 이력 저장 — openedAt 도 LocalDateTime 라 가정
        PackReveal reveal = PackReveal.builder()
                .buyerId(userId)
                .packOrder(order)  
                .openedAt(LocalDateTime.now())
                .build();
        reveal = revealRepo.save(reveal);

        // 4) 리빌 (팩당 3장 × qty) — 남은 조각 기준 가중 랜덤
        int draws = qty * 3;
        List<PackComposition> comps = compRepo.findAllByPackIdForUpdate(packId.longValue());

        List<BuyRevealResponse.RevealedCard> revealed = new ArrayList<>(draws);
        // === 온체인 지갑 주소 가져오기 ===
        Integer userIdInt = Math.toIntExact(userId);
        User user = usersRepo.findById(userIdInt)
                .orElseThrow(() -> new EntityNotFoundException("USER_NOT_FOUND"));
        String toAddress = user.getWalletAddress();
        if (toAddress == null || toAddress.isBlank()) {
            throw new IllegalStateException("USER_WALLET_ADDRESS_NOT_SET");
        }
        for (int k = 0; k < draws; k++) {
            int totalRemain = comps.stream()
                    .mapToInt(pc -> pc.getCurrentQuantity() == null ? 0 : pc.getCurrentQuantity())
                    .sum();
            if (totalRemain <= 0) throw new IllegalStateException("EMPTY_PACK");

            int r = ThreadLocalRandom.current().nextInt(totalRemain); // [0,total)
            int acc = 0;
            PackComposition picked = null;

            for (PackComposition pc : comps) {
                int remain = pc.getCurrentQuantity() == null ? 0 : pc.getCurrentQuantity();
                if (remain <= 0) continue;
                acc += remain;
                if (r < acc) { picked = pc; break; }
            }
            if (picked == null) throw new IllegalStateException("PICK_FAILED");

            // 수량 1 감소
            compRepo.decrementCurrentQuantity(picked.getId()); 
            compRepo.save(picked);

            // 5) 민팅 (온체인 Web3 호출)
            String tokenUri = buildTokenUri(picked);
            String metaHash = Hash.sha3(tokenUri);

            Map<String, Object> mintResult;
            try {
                mintResult = minting.mintOne(toAddress, tokenUri, metaHash);
            } catch (Exception e) {
                // RPC 호출/서명/네트워크 오류 등 → 런타임으로 감싸 트랜잭션 롤백 유도
                throw new IllegalStateException("MINT_RPC_FAILED", e);
            }

            if (!(Boolean) mintResult.getOrDefault("ok", false)) {
                throw new IllegalStateException("MINT_FAILED: " + mintResult.getOrDefault("error", "unknown"));
            }
            String onchainTokenId = String.valueOf(mintResult.get("tokenId"));
            String txHash = String.valueOf(mintResult.get("txHash")); // 필요하면 엔티티에 필드 추가해 저장

            // Nft 엔티티 저장 (✅ 실제 온체인 tokenId 사용)
            Nft nft = Nft.builder()
                    .tokenId(onchainTokenId)
                    .cardId(picked.getCard().getId().longValue())
                    .ownerId(userId)
                    .idolId(null)
                    .price(0.0d)
                    .createdAt(LocalDateTime.now())
                    .txHash(txHash)  
                    .build();
            nft = nftRepo.save(nft);

            // 👉 민팅 직후, 같은 스코프에서 바로 PackRevealItem 저장
            PackRevealItem item = PackRevealItem.builder()
                    .packReveal(reveal)
                    .cardId(picked.getCard().getId().longValue())
                    .nft(nft) // 여기에 방금 저장한 nft 객체
                    .assignedAt(LocalDateTime.now())
                    .build();
            revealItemRepo.save(item);

            revealed.add(new BuyRevealResponse.RevealedCard(
                    picked.getCard().getId().longValue(), nft.getId()));
        }

        // 7) 응답
        return new BuyRevealResponse(
                order.getId(), order.getPackId(), order.getBuyerId(),
                order.getQuantity(), order.getUnitPrice(), order.getTotalPrice(),
                order.getCreatedAt(), reveal.getOpenedAt(), revealed
        );
    }
    private String buildTokenUri(PackComposition picked) {
        Long cardId = picked.getCard().getId().longValue();
        // 예: S3/IPFS/CDN 등 실제 경로로 교체
        return "https://metadata.yourdomain.com/cards/" + cardId + ".json";
    }
}
