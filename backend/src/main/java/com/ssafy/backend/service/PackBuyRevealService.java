// package com.ssafy.backend.service;

// import com.ssafy.backend.blockchain.Minting;
// import com.ssafy.backend.domain.*;
// import com.ssafy.backend.dto.PackOrderDtos.BuyRevealResponse;
// import com.ssafy.backend.dto.PackPurchaseDtos.BuyRevealRequest;
// import com.ssafy.backend.repository.*;
// import com.ssafy.backend.IPFS.ExecUtils;
// import com.ssafy.backend.IPFS.IPFSService;
// import jakarta.persistence.EntityNotFoundException;
// import lombok.RequiredArgsConstructor;
// import org.springframework.stereotype.Service;
// import org.springframework.transaction.annotation.Transactional;
// import org.web3j.crypto.Hash;
// import org.springframework.web.server.ResponseStatusException;
// import org.springframework.http.HttpStatus;

// import java.io.IOException;
// import java.math.BigDecimal;
// import java.nio.charset.StandardCharsets;
// import java.nio.file.*;
// import java.sql.Timestamp;
// import java.time.Instant;
// import java.time.LocalDateTime;
// import java.util.*;
// import java.util.concurrent.ThreadLocalRandom;

// @Service
// @RequiredArgsConstructor
// public class PackBuyRevealService {

//     private final PackRepository packRepo;
//     private final CardRepository cardRepo;
//     private final SoboruWalletRepository soboruWalletRepo;
//     private final UserRepository usersRepo;
//     private final PackOrderRepository orderRepo;
//     private final PackRevealItemRepository revealItemRepo;
//     private final NftRepository nftRepo;
//     private final Minting minting;

//     private final IPFSService ipfsService;   // ✅ 메타데이터 업로드에 사용

//     @Transactional
//     public BuyRevealResponse buyAndReveal(Integer userId, Integer packId, BuyRevealRequest req) {

//         final int qty = req.quantity();
//         final String idemKey = req.idempotencyKey();

//         // 0) 멱등
//         Optional<PackOrder> existing = orderRepo.findByIdempotencyKey(idemKey);
//         if (existing.isPresent()) {
//             throw new ResponseStatusException(
//                 HttpStatus.CONFLICT,
//                 "IDEMPOTENCY_KEY_REUSED: 동일 멱등키 요청은 허용되지 않습니다."
//             );
//         }

//         // 1) Pack / Wallet 잠금
//         Pack pack = packRepo.findByIdForUpdate(packId)
//                 .orElseThrow(() -> new EntityNotFoundException("PACK_NOT_FOUND"));
//         SoboruWallets wallet = soboruWalletRepo.findByUserIdForUpdate(userId)
//                 .orElseThrow(() -> new EntityNotFoundException("WALLET_NOT_FOUND"));

//         // 2) 검증
//         Timestamp nowTs = Timestamp.from(Instant.now());
//         if (pack.getStartsAt() != null && nowTs.before(pack.getStartsAt())) throw new IllegalStateException("PACK_UPCOMING");
//         if (pack.getEndsAt() != null && !nowTs.before(pack.getEndsAt())) throw new IllegalStateException("PACK_ENDED");

//         Integer packRemain = pack.getCurrentQuantity() == null ? pack.getQuantity() : pack.getCurrentQuantity();
//         if (packRemain == null || packRemain < qty) throw new IllegalStateException("OUT_OF_STOCK");

//         if (pack.getPerPackLimit() != null && qty > pack.getPerPackLimit()) throw new IllegalStateException("OVER_ONCE_LIMIT");
//         int userPaid = orderRepo.sumPaidQuantityByBuyer(pack.getId().longValue(), userId);
//         if (pack.getPerWalletLimit() != null && userPaid + qty > pack.getPerWalletLimit()) throw new IllegalStateException("OVER_TOTAL_LIMIT");

//         BigDecimal unit = BigDecimal.valueOf(pack.getPrice() == null ? 0L : pack.getPrice().longValue());
//         BigDecimal total = unit.multiply(BigDecimal.valueOf(qty));
//         if (wallet.getBalance().compareTo(total) < 0) throw new IllegalStateException("INSUFFICIENT_BALANCE");

//         // 3) 차감/주문
//         wallet.setBalance(wallet.getBalance().subtract(total));
//         soboruWalletRepo.save(wallet);
//         pack.setCurrentQuantity(packRemain - qty);
//         packRepo.save(pack);

//         LocalDateTime nowLdt = nowTs.toLocalDateTime();
//         PackOrder order = PackOrder.builder()
//                 .unitPrice(unit).quantity(qty).totalPrice(total)
//                 .createdAt(nowLdt)
//                 .packId(pack.getId().longValue())
//                 .buyerId(userId)
//                 .idempotencyKey(idemKey)
//                 .build();
//         order = orderRepo.save(order);

//         // 4) 리빌
//         final int draws = qty * 3;
//         List<Card> cards = cardRepo.findAllByPackIdForUpdate(packId);
//         if (cards.isEmpty()) throw new IllegalStateException("EMPTY_PACK_DEFINITION");

//         User user = usersRepo.findById(userId).orElseThrow(() -> new EntityNotFoundException("USER_NOT_FOUND"));
//         String toAddress = Optional.ofNullable(user.getWalletAddress()).orElse("").trim();
//         if (toAddress.isEmpty()) throw new IllegalStateException("USER_WALLET_ADDRESS_NOT_SET");

//         List<BuyRevealResponse.RevealedCard> revealed = new ArrayList<>(draws);
//         LocalDateTime openedAt = nowLdt;

//         // 🔧 메타데이터 임시 작업 루트
//         Path metaRoot = createTempRoot();

//         Map<Long, Integer> editionCounters = new HashMap<>();

//         try {
//             for (int k = 0; k < draws; k++) {

//                 // 남은 총량
//                 int totalRemain = cards.stream()
//                         .mapToInt(c -> c.getCurrentQuantity() == null ? 0 : c.getCurrentQuantity())
//                         .sum();
//                 if (totalRemain <= 0) throw new IllegalStateException("EMPTY_PACK_STOCK");

//                 // 가중 랜덤
//                 int r = ThreadLocalRandom.current().nextInt(totalRemain);
//                 int acc = 0;
//                 Card picked = null;
//                 for (Card c : cards) {
//                     int remain = Optional.ofNullable(c.getCurrentQuantity()).orElse(0);
//                     if (remain <= 0) continue;
//                     acc += remain;
//                     if (r < acc) { picked = c; break; }
//                 }
//                 if (picked == null) throw new IllegalStateException("PICK_FAILED");

//                 // 시리얼 계산
//                 int totalQty     = Optional.ofNullable(picked.getQuantity()).orElse(0);
//                 int remainBefore = Optional.ofNullable(picked.getCurrentQuantity()).orElse(totalQty);
//                 // 동시성 감소
//                 int updated = cardRepo.decrementCurrentQuantity(picked.getId());
//                 if (updated == 0) { k--; continue; }

//                 int remainAfter = remainBefore - 1;
//                 picked.setCurrentQuantity(remainAfter);

//                 int serial = totalQty - remainAfter;

//                 // ---------- (A) 메타데이터 생성 & IPFS 업로드 ----------
//                 // ipfs:// 형태의 영상/이미지 URI 조립
//                 String animationIpfs = buildIpfsUri(picked.getVideoCid(), safe(picked.getVideoFilename()));
//                 String imageIpfs     = buildIpfsUri(picked.getImgCid(),   safe(picked.getImgFilename()));

//                 String metadataJson = buildMetadataJson(
//                         safe(picked.getTitle(), "Card #" + picked.getId()),
//                         safe(picked.getDescription(), ""),
//                         animationIpfs,
//                         imageIpfs,
//                         serial,                // Edition
//                         totalQty               // Total Editions
//                 );

//                 // 파일명 규칙: card-{cardId}-#serial.json
//                 String metaFileName = "card-" + picked.getId() + "-" + serial + ".json";

//                 // IPFS 업로드 → 루트 CID 반환 (디렉터리 CID)
//                 String metaRootCid = uploadJsonToIpfs(metaRoot, metadataJson, metaFileName);

//                 // tokenUri = ipfs://<루트CID>/<파일명>
//                 String tokenUri = "ipfs://" + metaRootCid + "/" + metaFileName;

//                 // ---------- (B) 민팅 ----------
//                 Map<String, Object> mintResult;
//                 try {
//                     mintResult = minting.mintOne(toAddress, tokenUri);
//                 } catch (Exception e) {
//                     throw new IllegalStateException("MINT_RPC_FAILED", e);
//                 }
//                 if (!(Boolean) mintResult.getOrDefault("ok", false)) {
//                     throw new IllegalStateException("MINT_FAILED: " + mintResult.getOrDefault("error", "unknown"));
//                 }
//                 String onchainTokenId = String.valueOf(mintResult.get("tokenId"));
//                 String txHash = String.valueOf(mintResult.get("txHash"));

//                 // ---------- (C) DB 반영 ----------
//                 NFT nft = NFT.builder()
//                         .tokenId(onchainTokenId)
//                         .serialNum(serial)
//                         .txHash(txHash)
//                         .price(0.0d)
//                         .createdAt(LocalDateTime.now())
//                         .cardId(picked.getId().longValue())
//                         .ownerId(userId)
//                         .build();
//                 nft = nftRepo.save(nft);

//                 PackRevealItem item = PackRevealItem.builder()
//                         .packOrder(order)
//                         .nft(nft)
//                         .assignedAt(LocalDateTime.now())
//                         .build();
//                 revealItemRepo.save(item);

//                 revealed.add(new BuyRevealResponse.RevealedCard(nft.getCardId(), nft.getId(),nft.getSerialNum(),picked.getTitle(),imageIpfs,animationIpfs));
//             }
//         } finally {
//             ExecUtils.deleteTreeQuietly(metaRoot);
//         }

//         // 5) 응답
//         return new BuyRevealResponse(
//                 order.getId(), order.getPackId(), order.getBuyerId(),
//                 order.getQuantity(), order.getUnitPrice(), order.getTotalPrice(),
//                 order.getCreatedAt(), openedAt, revealed
//         );
//     }

//     // -------------------- 메타데이터 유틸 --------------------

//     private static String safe(String v) { return v == null ? "" : v; }
//     private static String safe(String v, String fallback) { return (v == null || v.isBlank()) ? fallback : v; }

//     /**
//      * 파일 CID이면 filename 없이 ipfs://CID
//      * 디렉터리 CID이면 ipfs://CID/<filename>
//      */
//     private static String buildIpfsUri(String cid, String filename) {
//         if (cid == null || cid.isBlank()) return "";
//         if (filename == null || filename.isBlank()) return "ipfs://" + cid;
//         String fname = filename.startsWith("/") ? filename.substring(1) : filename;
//         return "ipfs://" + cid + "/" + fname;
//     }

//     /**
//      * NFT 메타데이터 JSON 생성 (요청한 형식)
//      */
//     private static String buildMetadataJson(String name,
//                                             String description,
//                                             String animationIpfs,
//                                             String imageIpfs,
//                                             int edition,
//                                             int totalEditions) {

//         // 단순 문자열 조립 (필요하면 Jackson으로 바꿔도 됨)
//         StringBuilder sb = new StringBuilder(512);
//         sb.append("{\n");
//         sb.append("  \"name\": ").append(jsons(name)).append(",\n");
//         sb.append("  \"description\": ").append(jsons(description)).append(",\n");
//         sb.append("  \"animation_url\": ").append(jsons(animationIpfs)).append(",\n");
//         sb.append("  \"image\": ").append(jsons(imageIpfs)).append(",\n");
//         sb.append("  \"attributes\": [\n");
//         sb.append("    { \"trait_type\": \"Edition\", \"value\": ").append(edition).append(" },\n");
//         sb.append("    { \"trait_type\": \"Total Editions\", \"value\": ").append(totalEditions).append(" }\n");
//         sb.append("  ]\n");
//         sb.append("}\n");
//         return sb.toString();
//     }

//     private static String jsons(String s) {
//         if (s == null) s = "";
//         // 아주 간단한 escape만 (따옴표/역슬래시/줄바꿈)
//         String esc = s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n");
//         return "\"" + esc + "\"";
//     }

//     /**
//      * 메타데이터 JSON을 임시 폴더에 저장 → 폴더를 CAR로 패킹 → 업로드 → 루트CID 반환
//      * (현재 ExecUtils.packWithIpfsCar는 "디렉터리 입력"이므로 metadata.json을 폴더에 넣어서 패킹)
//      */
//     private String uploadJsonToIpfs(Path metaRoot, String json, String metaFileName) {
//         try {
//             Path dir = Files.createTempDirectory(metaRoot, "meta-");
//             Path jsonPath = dir.resolve(metaFileName);
//             Files.writeString(jsonPath, json, StandardCharsets.UTF_8,
//                     StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);

//             Path carOut = metaRoot.resolve(dir.getFileName().toString() + ".car");
//             var pack = ExecUtils.packWithIpfsCar(dir, carOut);
//             String rootCid = pack.rootCid();
//             long carSize   = pack.carSizeBytes();

//             String bagCid  = ExecUtils.hashCar(carOut);
//             var storeResp  = ipfsService.storeAdd(bagCid, carSize);

//             // presigned가 있으면 PUT, 없으면 스킵(=이미 저장되었거나 대기 상태)
//             var opt = ipfsService.tryExtractPresignedFromStoreAdd(storeResp);
//             if (opt.isPresent()) {
//                 int code = ipfsService.putCar(opt.get().url(), opt.get().headers(), carOut);
//                 if (code != 200 && code != 204) {
//                     throw new IllegalStateException("IPFS_PUT_CAR_FAILED(code=" + code + ")");
//                 }
//             } else {
//                 // 필요 시 짧게 폴링 구현(선택):
//                 // opt = ipfsService.pollPresignedForStoreAdd(bagCid, Duration.ofSeconds(5));
//                 // if (opt.isPresent()) { ...PUT... }
//             }

//             ipfsService.uploadAdd(rootCid, carSize, List.of());
//             return rootCid;
//         } catch (IOException e) {
//             throw new RuntimeException("UPLOAD_META_IO_ERROR", e);
//         } catch (Exception e) {
//             throw new RuntimeException("UPLOAD_META_FAILED", e);
//         }
//     }


//     private static Path createTempRoot() {
//         try {
//             return Files.createTempDirectory("meta-ipfs-");
//         } catch (IOException e) {
//             throw new RuntimeException(e);
//         }
//     }
// }

package com.ssafy.backend.service;

import com.ssafy.backend.blockchain.Minting;
import com.ssafy.backend.domain.*;
import com.ssafy.backend.dto.PackOrderDtos.BuyRevealResponse;
import com.ssafy.backend.dto.PackPurchaseDtos.BuyRevealRequest;
import com.ssafy.backend.repository.*;
import com.ssafy.backend.IPFS.ExecUtils;
import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.IPFS.IpfsProxyController;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class PackBuyRevealService {

    private final PackRepository packRepo;
    private final CardRepository cardRepo;
    private final SoboruWalletRepository soboruWalletRepo;
    private final UserRepository usersRepo;
    private final PackOrderRepository orderRepo;
    private final PackRevealItemRepository revealItemRepo;
    private final NftRepository nftRepo;
    private final Minting minting;

    private final IPFSService ipfsService; // ✅ 메타데이터 업로드에 사용
    private final IpfsProxyController ipfsProxyController;  

    @Transactional
    public BuyRevealResponse buyAndReveal(Integer userId, Integer packId, BuyRevealRequest req) {

        final int qty = req.quantity();
        final String baseidemKey = req.idempotencyKey();

        // 0) 멱등
        Optional<PackOrder> existing = orderRepo.findByIdempotencyKey(baseidemKey);
        if (existing.isPresent()) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "IDEMPOTENCY_KEY_REUSED: 동일 멱등키 요청은 허용되지 않습니다."
            );
        }

        // 1) Pack / Wallet 잠금
        Pack pack = packRepo.findByIdForUpdate(packId)
                .orElseThrow(() -> new EntityNotFoundException("PACK_NOT_FOUND"));
        SoboruWallets wallet = soboruWalletRepo.findByUserIdForUpdate(userId)
                .orElseThrow(() -> new EntityNotFoundException("WALLET_NOT_FOUND"));

        // 2) 검증
        Timestamp nowTs = Timestamp.from(Instant.now());
        if (pack.getStartsAt() != null && nowTs.before(pack.getStartsAt())) throw new IllegalStateException("PACK_UPCOMING");
        if (pack.getEndsAt() != null && !nowTs.before(pack.getEndsAt())) throw new IllegalStateException("PACK_ENDED");

        Integer packRemain = pack.getCurrentQuantity() == null ? pack.getQuantity() : pack.getCurrentQuantity();
        if (packRemain == null || packRemain < qty) throw new IllegalStateException("OUT_OF_STOCK");

        if (pack.getPerPackLimit() != null && qty > pack.getPerPackLimit()) throw new IllegalStateException("OVER_ONCE_LIMIT");
        int userPaid = orderRepo.sumPaidQuantityByBuyer(pack.getId().longValue(), userId);
        if (pack.getPerWalletLimit() != null && userPaid + qty > pack.getPerWalletLimit()) throw new IllegalStateException("OVER_TOTAL_LIMIT");

        BigDecimal unit = BigDecimal.valueOf(pack.getPrice() == null ? 0L : pack.getPrice().longValue());
        BigDecimal total = unit.multiply(BigDecimal.valueOf(qty));
        if (wallet.getBalance().compareTo(total) < 0) throw new IllegalStateException("INSUFFICIENT_BALANCE");

        // 3) 차감/주문
        wallet.setBalance(wallet.getBalance().subtract(total));
        soboruWalletRepo.save(wallet);
        pack.setCurrentQuantity(packRemain - qty);
        packRepo.save(pack);

        LocalDateTime nowLdt = nowTs.toLocalDateTime();

        PackOrder order = PackOrder.builder()
                .unitPrice(unit).quantity(qty).totalPrice(total)
                .createdAt(nowLdt)
                .packId(pack.getId().longValue())
                .buyerId(userId)
                .idempotencyKey(baseidemKey)
                .build();
        order = orderRepo.save(order);

        // 4) 리빌
        final int perPackDraws = 3;
        List<Card> cards = cardRepo.findAllByPackIdForUpdate(packId);
        if (cards.isEmpty()) throw new IllegalStateException("EMPTY_PACK_DEFINITION");

        User user = usersRepo.findById(userId).orElseThrow(() -> new EntityNotFoundException("USER_NOT_FOUND"));
        String toAddress = Optional.ofNullable(user.getWalletAddress()).orElse("").trim();
        if (toAddress.isEmpty()) throw new IllegalStateException("USER_WALLET_ADDRESS_NOT_SET");

        LocalDateTime openedAt = nowLdt;

        List<BuyRevealResponse.RevealedCard> revealed = new ArrayList<>(perPackDraws);

        // 🔧 메타데이터 임시 작업 루트
        Path metaRoot = createTempRoot();

        // 배치 민팅용 수집 버퍼
        List<String> tokenUris = new ArrayList<>(perPackDraws * qty);
        List<MintCtx> ctxList  = new ArrayList<>(perPackDraws * qty);

        try {
            for (int k = 0; k < perPackDraws * qty; k++) {

                // 남은 총량
                int totalRemain = cards.stream()
                        .mapToInt(c -> c.getCurrentQuantity() == null ? 0 : c.getCurrentQuantity())
                        .sum();
                if (totalRemain <= 0) throw new IllegalStateException("EMPTY_PACK_STOCK");

                // 가중 랜덤
                int r = ThreadLocalRandom.current().nextInt(totalRemain);
                int acc = 0;
                Card picked = null;
                for (Card c : cards) {
                    int remain = Optional.ofNullable(c.getCurrentQuantity()).orElse(0);
                    if (remain <= 0) continue;
                    acc += remain;
                    if (r < acc) {
                        picked = c;
                        break;
                    }
                    if (picked == null) throw new IllegalStateException("PICK_FAILED");

                    // 시리얼 계산
                    int totalQty = Optional.ofNullable(picked.getQuantity()).orElse(0);
                    int remainBefore = Optional.ofNullable(picked.getCurrentQuantity()).orElse(totalQty);
                    // 동시성 감소
                    int updated = cardRepo.decrementCurrentQuantity(picked.getId());
                    if (updated == 0) {
                        k--;
                        continue;
                    }

                    int remainAfter = remainBefore - 1;
                    picked.setCurrentQuantity(remainAfter);

                    int serial = totalQty - remainAfter;

                    // ---------- (A) 메타데이터 생성 & IPFS 업로드 ----------
                    // ipfs:// 형태의 영상/이미지 URI 조립
                    String animationIpfs = buildIpfsUri(picked.getVideoCid(), safe(picked.getVideoFilename()));
                    String imageIpfs = buildIpfsUri(picked.getImgCid(), safe(picked.getImgFilename()));

                    String imageUrl = ipfsService.toIpfsUrl(picked.getImgCid(), picked.getImgFilename());
                    String videoUrl = ipfsProxyController.buildProxyUrl(picked.getVideoCid(), picked.getVideoFilename());

                    String metadataJson = buildMetadataJson(
                            safe(picked.getTitle(), "Card #" + picked.getId()),
                            safe(picked.getDescription(), ""),
                            animationIpfs,
                            imageIpfs,
                            serial,                // Edition
                            totalQty               // Total Editions
                    );

                    // 파일명 규칙: card-{cardId}-#serial.json
                    String metaFileName = "card-" + picked.getId() + "-" + serial + ".json";

                    // IPFS 업로드 → 루트 CID 반환 (디렉터리 CID)
                    String metaRootCid = uploadJsonToIpfs(metaRoot, metadataJson, metaFileName);

                    // tokenUri = ipfs://<루트CID>/<파일명>
                    String tokenUri = "ipfs://" + metaRootCid + "/" + metaFileName;

                    // 온체인 메타해시(선택): tokenUri의 keccak256
                    String metaHash = Hash.sha3(tokenUri);

                    // ---------- (B) 민팅 ----------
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

                    // ---------- (C) DB 반영 ----------
                    NFT nft = NFT.builder()
                            .tokenId(onchainTokenId)
                            .serialNum(serial)
                            .txHash(txHash)
                            .price(0.0d)
                            .createdAt(LocalDateTime.now())
                            .cardId(picked.getId().longValue())
                            .ownerId(userId)
                            .build();
                    nft = nftRepo.save(nft);

                    PackRevealItem item = PackRevealItem.builder()
                            .packOrder(order)
                            .nft(nft)
                            .assignedAt(LocalDateTime.now())
                            .build();
                    revealItemRepo.save(item);

                    revealed.add(new BuyRevealResponse.RevealedCard(nft.getCardId(), nft.getId(),nft.getSerialNum(),picked.getTitle(),imageUrl,videoUrl));

                }
                if (picked == null) throw new IllegalStateException("PICK_FAILED");

                // 시리얼 계산
                int totalQty = Optional.ofNullable(picked.getQuantity()).orElse(0);
                int remainBefore = Optional.ofNullable(picked.getCurrentQuantity()).orElse(totalQty);

                // 동시성 감소
                int updated = cardRepo.decrementCurrentQuantity(picked.getId());
                if (updated == 0) {
                    k--;
                    continue;
                }

                int remainAfter = remainBefore - 1;
                picked.setCurrentQuantity(remainAfter);

                int serial = totalQty - remainAfter;

                // ---------- (A) 메타데이터 생성 & IPFS 업로드 ----------
                // ipfs:// 형태의 영상/이미지 URI 조립
                String animationIpfs = buildIpfsUri(picked.getVideoCid(), safe(picked.getVideoFilename()));
                String imageIpfs     = buildIpfsUri(picked.getImgCid(),   safe(picked.getImgFilename()));

                String imageUrl = ipfsService.toIpfsUrl(picked.getImgCid(), picked.getImgFilename());
                String videoUrl = ipfsProxyController.buildProxyUrl(picked.getVideoCid(), picked.getVideoFilename());


                String metadataJson = buildMetadataJson(
                        safe(picked.getTitle(), "Card #" + picked.getId()),
                        safe(picked.getDescription(), ""),
                        animationIpfs,
                        imageIpfs,
                        serial,     // Edition
                        totalQty    // Total Editions
                );

                // 파일명 규칙: card-{cardId}-{serial}.json
                String metaFileName = "card-" + picked.getId() + "-" + serial + ".json";

                // IPFS 업로드 → 루트 CID 반환 (디렉터리 CID)
                String metaRootCid = uploadJsonToIpfs(metaRoot, metadataJson, metaFileName);

                // tokenUri = ipfs://<루트CID>/<파일명>
                String tokenUri = "ipfs://" + metaRootCid + "/" + metaFileName;

                // ---------- (B') 배치 민팅을 위한 모으기 ----------
                tokenUris.add(tokenUri);
                ctxList.add(new MintCtx(
                        picked.getId().longValue(),
                        serial,
                        imageIpfs,
                        animationIpfs,
                        imageUrl,
                        videoUrl
                ));
            }

            // -------- (B'') 실제 배치 민팅 호출 --------
            Map<String, Object> batchResult;
            try {
                batchResult = minting.mintBatch(toAddress, tokenUris);
            } catch (Exception e) {
                throw new IllegalStateException("MINT_BATCH_RPC_FAILED", e);
            }
            if (!(Boolean) batchResult.getOrDefault("ok", false)) {
                throw new IllegalStateException("MINT_BATCH_FAILED: " + batchResult.getOrDefault("error", "unknown"));
            }

            @SuppressWarnings("unchecked")
            List<String> tokenIds = (List<String>) batchResult.get("tokenIds");
            String txHash = String.valueOf(batchResult.get("txHash")); // 한 트랜잭션

            if (tokenIds == null || tokenIds.size() != tokenUris.size()) {
                throw new IllegalStateException("MINT_BATCH_SIZE_MISMATCH");
            }

            // -------- (C) DB 반영: tokenIds ↔ 컨텍스트 같은 순서로 매칭 --------
            for (int i = 0; i < tokenIds.size(); i++) {
                String onchainTokenId = tokenIds.get(i);
                MintCtx ctx = ctxList.get(i);

                NFT nft = NFT.builder()
                        .tokenId(onchainTokenId)
                        .serialNum(ctx.serial)
                        .txHash(txHash)                    // 배치 한 TX
                        .price(0.0d)
                        .createdAt(LocalDateTime.now())
                        .cardId(ctx.cardId)
                        .ownerId(userId)
                        .build();
                nft = nftRepo.save(nft);

                PackRevealItem item = PackRevealItem.builder()
                        .packOrder(order)
                        .nft(nft)
                        .assignedAt(LocalDateTime.now())
                        .build();
                revealItemRepo.save(item);

                revealed.add(new BuyRevealResponse.RevealedCard(
                        nft.getCardId(),
                        nft.getId(),
                        nft.getSerialNum(),
                        null,               // title 미사용
                        ctx.imageUrl,
                        ctx.videoUrl
                ));
            }

        } finally {
            ExecUtils.deleteTreeQuietly(metaRoot);
        }

        // 5) 응답
        return new BuyRevealResponse(
                order.getPackId(), order.getBuyerId(),
                order.getQuantity(), order.getUnitPrice().intValue(), order.getTotalPrice().intValue(),
                nowLdt, revealed
        );
    }

    // -------------------- 메타데이터 유틸 --------------------

    private static String safe(String v) { return v == null ? "" : v; }
    private static String safe(String v, String fallback) { return (v == null || v.isBlank()) ? fallback : v; }

    /**
     * 파일 CID이면 filename 없이 ipfs://CID
     * 디렉터리 CID이면 ipfs://CID/<filename>
     */
    private static String buildIpfsUri(String cid, String filename) {
        if (cid == null || cid.isBlank()) return "";
        if (filename == null || filename.isBlank()) return "ipfs://" + cid;
        String fname = filename.startsWith("/") ? filename.substring(1) : filename;
        return "ipfs://" + cid + "/" + fname;
    }

    /**
     * NFT 메타데이터 JSON 생성
     */
    private static String buildMetadataJson(String name,
                                            String description,
                                            String animationIpfs,
                                            String imageIpfs,
                                            int edition,
                                            int totalEditions) {
        StringBuilder sb = new StringBuilder(512);
        sb.append("{\n");
        sb.append("  \"name\": ").append(jsons(name)).append(",\n");
        sb.append("  \"description\": ").append(jsons(description)).append(",\n");
        sb.append("  \"animation_url\": ").append(jsons(animationIpfs)).append(",\n");
        sb.append("  \"image\": ").append(jsons(imageIpfs)).append(",\n");
        sb.append("  \"attributes\": [\n");
        sb.append("    { \"trait_type\": \"Edition\", \"value\": ").append(edition).append(" },\n");
        sb.append("    { \"trait_type\": \"Total Editions\", \"value\": ").append(totalEditions).append(" }\n");
        sb.append("  ]\n");
        sb.append("}\n");
        return sb.toString();
    }

    private static String jsons(String s) {
        if (s == null) s = "";
        String esc = s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n");
        return "\"" + esc + "\"";
    }

    /**
     * 메타데이터 JSON을 임시 폴더에 저장 → 폴더를 CAR로 패킹 → 업로드 → 루트CID 반환
     */
    private String uploadJsonToIpfs(Path metaRoot, String json, String metaFileName) {
        try {
            Path dir = Files.createTempDirectory(metaRoot, "meta-");
            Path jsonPath = dir.resolve(metaFileName);
            Files.writeString(jsonPath, json, StandardCharsets.UTF_8,
                    StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);

            Path carOut = metaRoot.resolve(dir.getFileName().toString() + ".car");

            var pack   = ExecUtils.packWithIpfsCar(dir, carOut);
            String rootCid = pack.rootCid();
            long carSize   = pack.carSizeBytes();

            String bagCid  = ExecUtils.hashCar(carOut);
            System.out.println("[IPFS] bagCid=" + bagCid);

            var storeResp  = ipfsService.storeAdd(bagCid, carSize);
            System.out.println("[IPFS] storeAdd resp=" + storeResp);

            var opt = ipfsService.tryExtractPresignedFromStoreAdd(storeResp);
            if (opt.isPresent()) {
                System.out.println("[IPFS] presigned PUT start");
                int code = ipfsService.putCar(opt.get().url(), opt.get().headers(), carOut);
                System.out.println("[IPFS] presigned PUT done, code=" + code);
                if (code != 200 && code != 204) {
                    throw new IllegalStateException("IPFS_PUT_CAR_FAILED(code=" + code + ")");
                }
            } else {
                System.out.println("[IPFS] no presigned URL (store only)");
            }

            System.out.println("[IPFS] uploadAdd start");
            ipfsService.uploadAdd(rootCid, carSize, List.of());
            System.out.println("[IPFS] uploadAdd done");

            return rootCid;

        } catch (IOException e) {
            e.printStackTrace();
            throw new RuntimeException("UPLOAD_META_IO_ERROR", e);
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("UPLOAD_META_FAILED", e);
        }
    }

    private static Path createTempRoot() {
        try {
            return Files.createTempDirectory("meta-ipfs-");
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    // -------- 배치 민팅 컨텍스트 보관용 --------
    private static final class MintCtx {
        final long cardId;
        final int serial;
        final String imageIpfs;
        final String animationIpfs;
        final String imageUrl;
        final String videoUrl;

        MintCtx(long cardId, int serial, String imageIpfs, String animationIpfs, String imageUrl, String videoUrl) {
            this.cardId = cardId;
            this.serial = serial;
            this.imageIpfs = imageIpfs;
            this.animationIpfs = animationIpfs;
            this.imageUrl = imageUrl;
            this.videoUrl = videoUrl;
        }
    }
}
