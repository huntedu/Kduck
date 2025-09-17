package com.ssafy.backend.service;

import com.ssafy.backend.IPFS.ExecUtils;
import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.domain.Card;
import com.ssafy.backend.dto.CardDtos;
import com.ssafy.backend.repository.CardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.beans.factory.annotation.Value;

import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final IPFSService ipfsService;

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

    /**
     * 카드 생성:
     * 1) (선택) 썸네일 업로드 → imgCid
     * 2) (선택) 비디오 업로드 → videoCid
     * 3) DB 저장 및 응답(서비스에서 URL 조립)
     */
    public CardDtos.CardResponse create(CardDtos.CreateCardRequest meta,
                                        MultipartFile coverImage,
                                        MultipartFile video) throws Exception {

        String imgCid = null;
        String videoCid = null;
        String imgFilename = (coverImage != null && !coverImage.isEmpty())
                ? Objects.toString(coverImage.getOriginalFilename(), "image")
                : null;
        String videoFilename = (video != null && !video.isEmpty())
                ? Objects.toString(video.getOriginalFilename(), "video")
                : null;

        Path rootTmp = Files.createTempDirectory("card-ipfs-");
        try {
            // (1) 이미지 업로드
            if (coverImage != null && !coverImage.isEmpty()) {
                imgCid = uploadSingleToIpfs(rootTmp, "img", coverImage);
            }
            // (2) 비디오 업로드
            if (video != null && !video.isEmpty()) {
                videoCid = uploadSingleToIpfs(rootTmp, "video", video);
            }

            // (3) DB 저장 (filename도 함께 저장)
            Card card = Card.builder()
                    .title(meta.title())
                    .description(meta.description())
                    .authorName(meta.authorName())
                    .authorId(meta.authorId())
                    .imgCid(imgCid)
                    .videoCid(videoCid)
                    .imgFilename(imgFilename)
                    .videoFilename(videoFilename)
                    .quantity(0)
                    .currentQuantity(0)
                    .idolId(null)
                    .build();

            Card saved = cardRepository.save(card);

            // 서비스에서 URL 조립 (루트 CID+파일명 or 파일 CID)
            String imgUrl = toIpfsUrl(saved.getImgCid(), saved.getImgFilename());
            String videoUrl = toIpfsUrl(saved.getVideoCid(), saved.getVideoFilename());

            return new CardDtos.CardResponse(
                    saved.getId(),
                    saved.getTitle(),
                    saved.getDescription(),
                    saved.getAuthorName(),
                    saved.getAuthorId(),
                    saved.getImgCid(),
                    saved.getVideoCid(),
                    saved.getCreatedAt(),
                    imgUrl,
                    videoUrl
            );

        } finally {
            ExecUtils.deleteTreeQuietly(rootTmp);
        }
    }

    /**
     * 목록 조회: CID + (서비스 조립) URL 함께 반환
     */
    public List<CardDtos.CardResponse> getCards() {
        List<Card> cards = cardRepository.findAll();
        List<CardDtos.CardResponse> cardDtos = new ArrayList<>();

        cards.forEach(card -> {
            String imgUrl = toIpfsUrl(card.getImgCid(), card.getImgFilename());
            String videoUrl = toIpfsUrl(card.getVideoCid(), card.getVideoFilename());
            cardDtos.add(new CardDtos.CardResponse(
                    card.getId(),
                    card.getTitle(),
                    card.getDescription(),
                    card.getAuthorName(),
                    card.getAuthorId(),
                    card.getImgCid(),
                    card.getVideoCid(),
                    card.getCreatedAt(),
                    imgUrl,
                    videoUrl
            ));
        });
        return cardDtos;
    }

    /**
     * 상세 조회: CID + (서비스 조립) URL 함께 반환
     */
    public CardDtos.CardResponse getCardById(Integer cardId) {
        Card card = cardRepository.findById(cardId).orElseThrow();

        String imgUrl = toIpfsUrl(card.getImgCid(), card.getImgFilename());
        String videoUrl = toIpfsUrl(card.getVideoCid(), card.getVideoFilename());

        return new CardDtos.CardResponse(
                card.getId(),
                card.getTitle(),
                card.getDescription(),
                card.getAuthorName(),
                card.getAuthorId(),
                card.getImgCid(),
                card.getVideoCid(),
                card.getCreatedAt(),
                imgUrl,
                videoUrl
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
     * 단일 파일을 하위 폴더에 저장 → 그 폴더만 CAR로 패킹 → 브리지 등록 → presigned PUT → rootCid 반환
     * (현재 rootCid는 '디렉터리 CID'일 수 있음. 파일 CID를 쓰고 싶으면 ipfs-car '--no-wrap' 방식으로 개선 가능)
     */
    private String uploadSingleToIpfs(Path rootTmp, String subDirName, MultipartFile file) throws Exception {
        Path workDir = rootTmp.resolve(subDirName);
        Files.createDirectories(workDir);

        String filename = Objects.requireNonNullElse(file.getOriginalFilename(), subDirName);
        Path filePath = workDir.resolve(filename);
        file.transferTo(filePath.toFile());

        Path carOut = workDir.resolveSibling(workDir.getFileName().toString() + ".car");
        var pack = ExecUtils.packWithIpfsCar(workDir, carOut); // rootCid, carSizeBytes
        String rootCid = pack.rootCid();
        long carSize = pack.carSizeBytes();

        String bagCid = ExecUtils.hashCar(carOut);
        var storeResp = ipfsService.storeAdd(bagCid, carSize);
        var presigned = ipfsService.extractPresignedFromStoreAdd(storeResp);

        int code = ipfsService.putCar(presigned.url(), presigned.headers(), carOut);
        if (code != 200 && code != 204) {
            throw new IllegalStateException("IPFS 업로드 실패 (" + subDirName + ", code=" + code + ")");
        }

        ipfsService.uploadAdd(rootCid, carSize, java.util.List.of());
        return rootCid;
    }
}
