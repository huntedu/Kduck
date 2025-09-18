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
import java.util.Collections;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final IPFSService ipfsService;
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
            if (coverImage != null && !coverImage.isEmpty()) {
                imgCid = uploadSingleToIpfs(rootTmp, "img", coverImage);
            }
            if (video != null && !video.isEmpty()) {
                videoCid = uploadSingleToIpfs(rootTmp, "video", video);
            }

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

            String imgUrl = ipfsService.toIpfsUrl(saved.getImgCid(), saved.getImgFilename());
            String videoUrl = ipfsService.toIpfsUrl(saved.getVideoCid(), saved.getVideoFilename());

            return new CardDtos.CardResponse(
                    saved.getId(),
                    saved.getTitle(),
                    saved.getDescription(),
                    saved.getAuthorName(),
                    saved.getAuthorId(),
                    saved.getCreatedAt(),
                    imgUrl,
                    videoUrl
            );

        } finally {
            ExecUtils.deleteTreeQuietly(rootTmp);
        }
    }

    public List<CardDtos.CardResponse> getCards() {
        List<Card> cards = cardRepository.findAll();
        List<CardDtos.CardResponse> cardDtos = new ArrayList<>();

        cards.forEach(card -> {
            String imgUrl = ipfsService.toIpfsUrl(card.getImgCid(), card.getImgFilename());
            String videoUrl = ipfsService.toIpfsUrl(card.getVideoCid(), card.getVideoFilename());
            cardDtos.add(new CardDtos.CardResponse(
                    card.getId(),
                    card.getTitle(),
                    card.getDescription(),
                    card.getAuthorName(),
                    card.getAuthorId(),
                    card.getCreatedAt(),
                    imgUrl,
                    videoUrl
            ));
        });
        return cardDtos;
    }

    public CardDtos.CardDetailResponse getCardById(Integer cardId) {
        CardRepository.PublicCardListProjection card = cardRepository.findByIdwithPackname(cardId);
        Card c = card.getCard();
        String imgUrl = ipfsService.toIpfsUrl(c.getImgCid(), c.getImgFilename());
        String videoUrl = ipfsService.toIpfsUrl(c.getVideoCid(), c.getVideoFilename());

        return new CardDtos.CardDetailResponse(
                new CardDtos.CardDetailResponse.Card(
                        c.getId(),
                        c.getTitle(),
                        c.getDescription(),
                        c.getAuthorName(),
                        card.getPackName(),
                        null,
                        c.getAuthorId(),
                        imgUrl,
                        videoUrl,
                        c.getCreatedAt()
                ),
                Collections.emptyList(),
                Collections.emptyList()
        );
    }

    public void deleteCardById(Integer cardId) {
        Card card = cardRepository.findById(cardId).orElseThrow();
        if (card.getPack() != null) {
            throw new IllegalStateException("이 카드는 팩에 소속되어 있어 삭제할 수 없습니다.");
        }
        cardRepository.delete(card);
    }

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

    public List<CardDtos.publicCardResponse> getPublicCards() {
        List<CardRepository.PublicCardListProjection> cards = cardRepository.findAllPublic();
        List<CardDtos.publicCardResponse> cardDtos = new ArrayList<>();

        cards.forEach(card -> {
            Card c = card.getCard();
            cardDtos.add(new CardDtos.publicCardResponse(
                    c.getId(),
                    c.getTitle(),
                    c.getDescription(),
                    card.getPackName(),
                    null,
                    c.getAuthorName(),
                    c.getAuthorId(),
                    ipfsService.toIpfsUrl(c.getImgCid(), c.getImgFilename()),
                    ipfsService.toIpfsUrl(c.getVideoCid(), c.getVideoFilename()),
                    card.getSellCount(),
                    card.getRevealCount() == null ? 0 : card.getRevealCount().intValue(),
                    c.getCreatedAt()
            ));
        });

        return cardDtos;
    }
}
