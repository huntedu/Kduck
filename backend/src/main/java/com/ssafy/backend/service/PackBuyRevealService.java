package com.ssafy.backend.service;

import com.ssafy.backend.blockchain.Minting;
import com.ssafy.backend.domain.Card;
import com.ssafy.backend.domain.Nft;
import com.ssafy.backend.domain.Pack;
import com.ssafy.backend.domain.PackOrder;
import com.ssafy.backend.domain.PackRevealItem;
import com.ssafy.backend.domain.SoboruWallets;
import com.ssafy.backend.domain.User;
import com.ssafy.backend.dto.PackOrderDtos.BuyRevealResponse;
import com.ssafy.backend.dto.PackPurchaseDtos.BuyRevealRequest;
import com.ssafy.backend.repository.CardRepository;
import com.ssafy.backend.repository.NftRepository;
import com.ssafy.backend.repository.PackOrderRepository;
import com.ssafy.backend.repository.PackRepository;
import com.ssafy.backend.repository.PackRevealItemRepository;
import com.ssafy.backend.repository.SoboruWalletRepository;
import com.ssafy.backend.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.web3j.crypto.Hash;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class PackBuyRevealService {

    private final PackRepository packRepo;
    private final CardRepository cardRepo;                    // ✅ 카드 기반 추첨/감소
    private final SoboruWalletRepository soboruWalletRepo;
    private final UserRepository usersRepo;
    private final PackOrderRepository orderRepo;
    private final PackRevealItemRepository revealItemRepo;    // ✅ PackOrder 직접 참조
    private final NftRepository nftRepo;
    private final Minting minting;

    @Transactional
    public BuyRevealResponse buyAndReveal(Integer userId, Integer packId, BuyRevealRequest req) {

        final int qty = req.quantity();
        final String idemKey = req.idempotencyKey();

        // 0) 멱등 처리: 기존 주문이 있으면 해당 주문의 리빌 아이템으로 응답 구성
        Optional<PackOrder> existing = orderRepo.findByIdempotencyKey(idemKey);
        if (existing.isPresent()) {
            PackOrder o = existing.get();
            var items = revealItemRepo.findAllByPackOrder_Id(o.getId());

            LocalDateTime openedAt = items.stream()
                    .map(PackRevealItem::getAssignedAt)
                    .filter(Objects::nonNull)
                    .min(LocalDateTime::compareTo)
                    .orElse(o.getCreatedAt());

            var revealed = items.stream()
                    .map(it -> new BuyRevealResponse.RevealedCard(
                            it.getNft().getCardId(),
                            it.getNft().getId()
                    ))
                    .toList();

            return new BuyRevealResponse(
                    o.getId(), o.getPackId(), o.getBuyerId(),
                    o.getQuantity(), o.getUnitPrice(), o.getTotalPrice(),
                    o.getCreatedAt(), openedAt, revealed
            );
        }

        // 1) Pack / Wallet 잠금
        Pack pack = packRepo.findByIdForUpdate(packId)
                .orElseThrow(() -> new EntityNotFoundException("PACK_NOT_FOUND"));
        SoboruWallets wallet = soboruWalletRepo.findByUserIdForUpdate(userId)
                .orElseThrow(() -> new EntityNotFoundException("WALLET_NOT_FOUND"));

        // 2) 기간/재고/한도/잔액 검증
        Timestamp nowTs = Timestamp.from(Instant.now());

        if (pack.getStartsAt() != null && nowTs.before(pack.getStartsAt())) {
            throw new IllegalStateException("PACK_UPCOMING");
        }
        if (pack.getEndsAt() != null && !nowTs.before(pack.getEndsAt())) {
            throw new IllegalStateException("PACK_ENDED");
        }

        Integer packRemain = pack.getCurrentQuantity() == null ? pack.getQuantity() : pack.getCurrentQuantity();
        if (packRemain == null || packRemain < qty) {
            throw new IllegalStateException("OUT_OF_STOCK");
        }

        // 1회 한도
        if (pack.getPerPackLimit() != null && qty > pack.getPerPackLimit()) {
            throw new IllegalStateException("OVER_ONCE_LIMIT");
        }

        // 지갑별 누적 한도 (상태 구분 없이 합산)
        int userPaid = orderRepo.sumPaidQuantityByBuyer(pack.getId().longValue(), userId);
        if (pack.getPerWalletLimit() != null && userPaid + qty > pack.getPerWalletLimit()) {
            throw new IllegalStateException("OVER_TOTAL_LIMIT");
        }

        // 가격/잔액
        BigDecimal unit = BigDecimal.valueOf(pack.getPrice() == null ? 0L : pack.getPrice().longValue());
        BigDecimal total = unit.multiply(BigDecimal.valueOf(qty));
        if (wallet.getBalance().compareTo(total) < 0) {
            throw new IllegalStateException("INSUFFICIENT_BALANCE");
        }

        // 3) 잔액 차감 + 팩 남은 수량 감소 + 주문 생성
        wallet.setBalance(wallet.getBalance().subtract(total));
        soboruWalletRepo.save(wallet);

        pack.setCurrentQuantity(packRemain - qty);
        packRepo.save(pack);

        LocalDateTime nowLdt = nowTs.toLocalDateTime();

        PackOrder order = PackOrder.builder()
                .unitPrice(unit)
                .quantity(qty)
                .totalPrice(total)
                .createdAt(nowLdt)
                .packId(pack.getId().longValue())
                .buyerId(userId)
                .idempotencyKey(idemKey)
                .build();
        order = orderRepo.save(order);

        // 4) 리빌: 슬롯 수 반영
        final int slots = (pack.getSlots() == null || pack.getSlots() <= 0) ? 1 : pack.getSlots();
        final int draws = qty * 3;

        // 카드 목록 잠금 조회
        List<Card> cards = cardRepo.findAllByPackIdForUpdate(packId);
        if (cards.isEmpty()) throw new IllegalStateException("EMPTY_PACK_DEFINITION");

        // 지갑 주소
        User user = usersRepo.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("USER_NOT_FOUND"));
        String toAddress = Optional.ofNullable(user.getWalletAddress()).orElse("").trim();
        if (toAddress.isEmpty()) throw new IllegalStateException("USER_WALLET_ADDRESS_NOT_SET");

        List<BuyRevealResponse.RevealedCard> revealed = new ArrayList<>(draws);
        LocalDateTime openedAt = nowLdt;

        for (int k = 0; k < draws; k++) {
            // 남은 총 카드 수량
            int totalRemain = cards.stream()
                    .mapToInt(c -> c.getCurrentQuantity() == null ? 0 : c.getCurrentQuantity())
                    .sum();
            if (totalRemain <= 0) throw new IllegalStateException("EMPTY_PACK_STOCK");

            // 가중 랜덤 선택
            int r = ThreadLocalRandom.current().nextInt(totalRemain);
            int acc = 0;
            Card picked = null;
            for (Card c : cards) {
                int remain = c.getCurrentQuantity() == null ? 0 : c.getCurrentQuantity();
                if (remain <= 0) continue;
                acc += remain;
                if (r < acc) { picked = c; break; }
            }
            if (picked == null) throw new IllegalStateException("PICK_FAILED");

            // 시리얼 계산: 감소 전 기준
            int totalQty     = Optional.ofNullable(picked.getQuantity()).orElse(0);
            int remainBefore = Optional.ofNullable(picked.getCurrentQuantity()).orElse(totalQty);
            int serial       = totalQty - remainBefore + 1;

            // 동시성 안전 감소 (경합 시 재시도)
            int updated = cardRepo.decrementCurrentQuantity(picked.getId());
            if (updated == 0) { k--; continue; }

            // 민팅
            String tokenUri = buildTokenUri(picked.getId().longValue());
            String metaHash = Hash.sha3(tokenUri);

            Map<String, Object> mintResult;
            try {
                mintResult = minting.mintOne(toAddress, tokenUri, metaHash);
            } catch (Exception e) {
                throw new IllegalStateException("MINT_RPC_FAILED", e);
            }
            if (!(Boolean) mintResult.getOrDefault("ok", false)) {
                throw new IllegalStateException("MINT_FAILED: " + mintResult.getOrDefault("error", "unknown"));
            }
            String onchainTokenId = String.valueOf(mintResult.get("tokenId"));
            String txHash = String.valueOf(mintResult.get("txHash"));

            // NFT 저장
            Nft nft = Nft.builder()
                    .tokenId(onchainTokenId)
                    .serialNum(serial)
                    .txHash(txHash)
                    .price(0.0d)
                    .createdAt(LocalDateTime.now())
                    .cardId(picked.getId().longValue())
                    .ownerId(userId)
                    .build();
            nft = nftRepo.save(nft);

            // 리빌 아이템 저장 (PackOrder 직접 참조)
            PackRevealItem item = PackRevealItem.builder()
                    .packOrder(order)
                    .nft(nft)
                    .assignedAt(LocalDateTime.now())
                    .build();
            revealItemRepo.save(item);

            revealed.add(new BuyRevealResponse.RevealedCard(nft.getCardId(), nft.getId()));
        }

        // 5) 응답
        return new BuyRevealResponse(
                order.getId(), order.getPackId(), order.getBuyerId(),
                order.getQuantity(), order.getUnitPrice(), order.getTotalPrice(),
                order.getCreatedAt(), openedAt, revealed
        );
    }

    private String buildTokenUri(Long cardId) {
        return "https://metadata.yourdomain.com/cards/" + cardId + ".json";
    }
}
