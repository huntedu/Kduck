package com.ssafy.backend.service;

import com.ssafy.backend.IPFS.ExecUtils;
import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.domain.Card;
import com.ssafy.backend.dto.CardDtos;
import com.ssafy.backend.repository.CardRepository;
// import com.ssafy.backend.s3.S3StorageService;
// import com.ssafy.backend.s3.S3UrlService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration; // (남아있던 import. 필요 없으면 제거해도 됩니다)
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final IPFSService ipfsService;

    // private final S3StorageService s3Storage; // S3 미사용
    // private final S3UrlService s3Url;         // S3 미사용

    /**
     * 카드 생성:
     * 1) (선택) 썸네일 업로드 → imgCid
     * 2) (선택) 비디오 업로드 → videoCid
     * 3) DB 저장 및 응답
     */
    public CardDtos.CardResponse create(CardDtos.CreateCardRequest meta,
                                        MultipartFile coverImage,
                                        MultipartFile video) throws Exception {

        String imgCid = null;
        String videoCid = null;

        // 임시 작업 루트 디렉토리
        Path rootTmp = Files.createTempDirectory("card-ipfs-");
        try {
            // ---------- (1) 썸네일 업로드 → imgCid ----------
            if (coverImage != null && !coverImage.isEmpty()) {
                imgCid = uploadSingleToIpfs(rootTmp, "img", coverImage);
            }

            // ---------- (2) 비디오 업로드 → videoCid ----------
            if (video != null && !video.isEmpty()) {
                videoCid = uploadSingleToIpfs(rootTmp, "video", video);
            }

            // ---------- (3) DB 저장 ----------
            Card card = Card.builder()
                    .title(meta.title())
                    .description(meta.description())
                    .authorName(meta.authorName())
                    .authorId(meta.authorId())
                    // --- S3 관련 주석 처리 ---
                    // .coverImageBucket(null)
                    // .coverImageKey(null)
                    // .videoBucket(null)
                    // .videoKey(null)
                    // .videoSha256(null)
                    // -------------------------
                    .imgCid(imgCid)
                    .videoCid(videoCid)
                    .quantity(0)        // 기본 0 (팩 분배 시 갱신)
                    .currentQuantity(0) // 기본 0
                    .idolId(null)
                    .build();

            Card saved = cardRepository.save(card);

            // --- S3 presigned 미사용 ---
            // String presigned = s3Url.presignedGet(saved.getCoverImageBucket(), saved.getCoverImageKey(), Duration.ofMinutes(30));
            // String video_presigned = s3Url.presignedGet(saved.getVideoBucket(), saved.getVideoKey(), Duration.ofMinutes(30));

            // DTO 시그니처가 (id, title, description, authorName, authorId, imgCid, videoCid, createdAt) 라는 가정
            return new CardDtos.CardResponse(
                    saved.getId(),
                    saved.getTitle(),
                    saved.getDescription(),
                    saved.getAuthorName(),
                    saved.getAuthorId(),
                    saved.getImgCid(),
                    saved.getVideoCid(),
                    saved.getCreatedAt()
            );

        } catch (Exception e) {
            throw e;
        } finally {
            // 임시 작업 디렉토리 정리
            ExecUtils.deleteTreeQuietly(rootTmp);
        }
    }

    /**
     * 목록 조회: presigned URL 대신 CID를 그대로 반환
     */
    public List<CardDtos.CardResponse> getCards() {
        List<Card> cards = cardRepository.findAll();
        List<CardDtos.CardResponse> cardDtos = new ArrayList<>();

        cards.forEach(card -> {
            // --- S3 presigned 미사용 ---
            // String presigned = s3Url.presignedGet(card.getCoverImageBucket(), card.getCoverImageKey(), Duration.ofMinutes(30));
            // String video_presigned = s3Url.presignedGet(card.getVideoBucket(), card.getVideoKey(), Duration.ofMinutes(30));

            cardDtos.add(new CardDtos.CardResponse(
                    card.getId(),
                    card.getTitle(),
                    card.getDescription(),
                    card.getAuthorName(),
                    card.getAuthorId(),
                    card.getImgCid(),
                    card.getVideoCid(),
                    card.getCreatedAt()
            ));
        });
        return cardDtos;
    }

    /**
     * 상세 조회: presigned URL 대신 CID 반환
     */
    public CardDtos.CardResponse getCardById(Integer cardId) {
        Card card = cardRepository.findById(cardId).orElseThrow();

        // --- S3 presigned 미사용 ---
        // String presigned = s3Url.presignedGet(card.getCoverImageBucket(), card.getCoverImageKey(), Duration.ofMinutes(30));
        // String video_presigned = s3Url.presignedGet(card.getVideoBucket(), card.getVideoKey(), Duration.ofMinutes(30));

        return new CardDtos.CardResponse(
                card.getId(),
                card.getTitle(),
                card.getDescription(),
                card.getAuthorName(),
                card.getAuthorId(),
                card.getImgCid(),
                card.getVideoCid(),
                card.getCreatedAt()
        );
    }

    public void deleteCardById(Integer cardId) {
        Card card = cardRepository.findById(cardId).orElseThrow();
        if (card.getPack() != null) {
            throw new IllegalStateException("이 카드는 팩에 소속되어 있어 삭제할 수 없습니다.");
        }
        cardRepository.delete(card);
    }

    // ===================== 내부 유틸 =====================

    /**
     * 단일 파일을 임시 하위 폴더에 저장 → 해당 폴더만 CAR로 패킹 → 브리지 등록 → presigned PUT → rootCid 반환
     */
    // CardService.java – uploadSingleToIpfs만 교체
    private String uploadSingleToIpfs(Path rootTmp, String subDirName, MultipartFile file) throws Exception {
        // 1) 하위 작업 디렉토리 준비
        Path workDir = rootTmp.resolve(subDirName);
        Files.createDirectories(workDir);

        // 2) 원본 파일 저장
        String filename = Objects.requireNonNullElse(file.getOriginalFilename(), subDirName);
        Path filePath = workDir.resolve(filename);
        file.transferTo(filePath.toFile());

        // 3) CAR 패킹 (해당 디렉터리만)
        Path carOut = workDir.resolveSibling(workDir.getFileName().toString() + ".car");
        var pack = ExecUtils.packWithIpfsCar(workDir, carOut); // rootCid, carPath, carSizeBytes
        String rootCid = pack.rootCid();
        long carSize  = pack.carSizeBytes();

        // 4) bagCID 계산 (store/add 는 bagCID 필요)
        String bagCid = ExecUtils.hashCar(carOut);

        // 5) store/add → presigned(업로드 대상 URL/헤더 받기)
        var storeResp = ipfsService.storeAdd(bagCid, carSize);
        var presigned = ipfsService.extractPresignedFromStoreAdd(storeResp);

        // 6) presigned PUT 로 CAR 업로드
        int code = ipfsService.putCar(presigned.url(), presigned.headers(), carOut);
        if (code != 200 && code != 204) {
            throw new IllegalStateException("IPFS 업로드 실패 (" + subDirName + ", code=" + code + ")");
        }

        // 7) (선택) 루트 등록 — 단일 CAR이므로 shards 비움
        ipfsService.uploadAdd(rootCid, carSize, java.util.List.of());

        return rootCid;
    }

}
