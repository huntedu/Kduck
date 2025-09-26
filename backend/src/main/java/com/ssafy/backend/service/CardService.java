package com.ssafy.backend.service;

import com.ssafy.backend.IPFS.ExecUtils;
import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.IPFS.IpfsProxyController;
import com.ssafy.backend.domain.Card;
import com.ssafy.backend.domain.Idol;
import com.ssafy.backend.domain.Listing;
import com.ssafy.backend.domain.User;
import com.ssafy.backend.dto.CardDtos;
import com.ssafy.backend.enums.ListingStatus;
import com.ssafy.backend.repository.*;
import com.ssafy.backend.s3.S3UrlService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Timestamp;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final UserRepository userRepository;
    private final IPFSService ipfsService;
    private final ListingRepository listingRepository;
    private final TransactionRepository transactionRepository;
    private final S3UrlService  s3UrlService;
    private final IdolRepository idolRepository;
    private final IpfsProxyController ipfsProxyController;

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
            User agency = userRepository.findById(meta.agencyId())
                    .orElseThrow(() -> new EntityNotFoundException("User not found: "));
            Card card = Card.builder()
                    .title(meta.title())
                    .description(meta.description())
                    .authorName(agency.getName())
                    .authorId(meta.agencyId())
                    .idolId(meta.idolId())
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
            String videoUrl = null;
            if (card.getVideoCid() != null && card.getVideoFilename() != null) {
                videoUrl = ipfsProxyController.buildProxyUrl(card.getVideoCid(), card.getVideoFilename());
            }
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
        String videoUrl = null;
        if (c.getVideoCid() != null && c.getVideoFilename() != null) {
        videoUrl = ipfsProxyController.buildProxyUrl(c.getVideoCid(), c.getVideoFilename());
        }
        Timestamp now = new Timestamp(System.currentTimeMillis());
        List<Listing> activeListings = listingRepository.findActiveByCardId(Long.valueOf(cardId), ListingStatus.ACTIVE, now);


        List<CardDtos.CardDetailResponse.Listing> listingDtos = activeListings.stream()
                .map(l -> {
                    var seller = l.getSeller();
                    var nft = l.getNft();
                    return new CardDtos.CardDetailResponse.Listing(
                            l.getId().intValue(),
                            seller.getId(),
                            seller.getName(),
                            s3UrlService.presignedGet(seller.getProfileImageBucket(), seller.getProfileImageKey(), Duration.ofMinutes(30)),
                            nft.getSerialNum() == null ? null : nft.getSerialNum().toString(),
                            null,
                            new java.sql.Timestamp(l.getExpiresAt().getTime()),
                            l.getPrice(),
                            l.getCreatedAt()
                    );
                }).toList();

        var top5 = transactionRepository.findRecentCompletedByCardId(cardId, PageRequest.of(0, 5));

        List<CardDtos.CardDetailResponse.Transaction> txDtos = top5.stream()
                .map(t -> {
                    var buyer = t.getBuyer();
                    var nft = t.getNft();
                    return new CardDtos.CardDetailResponse.Transaction(
                            t.getId().intValue(),
                            buyer.getId(),
                            buyer.getName(),
                            s3UrlService.presignedGet(buyer.getProfileImageBucket(), buyer.getProfileImageKey(), Duration.ofMinutes(30)),
                            nft.getSerialNum() == null ? null : nft.getSerialNum().toString(),
                            t.getPrice(),
                            t.getCreatedAt()
                    );
                }).toList();

        Idol idol = idolRepository.findById(Long.valueOf(c.getIdolId()))
                .orElseThrow(() -> new EntityNotFoundException("Idol not found: "));

        return new CardDtos.CardDetailResponse(
                new CardDtos.CardDetailResponse.Card(
                        c.getId(),
                        c.getTitle(),
                        c.getDescription(),
                        c.getAuthorName(),
                        card.getPackName(),
                        idol==null?"":idol.getName(),
                        c.getAuthorId(),
                        imgUrl,
                        videoUrl,
                        c.getCreatedAt()
                ),
                txDtos,
                listingDtos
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
            Idol idol = idolRepository.findById(Long.valueOf(c.getIdolId()))
                    .orElseThrow(() -> new EntityNotFoundException("Idol not found: "));
            String videoUrl = null;
            if (c.getVideoCid() != null && c.getVideoFilename() != null) {
                videoUrl = ipfsProxyController.buildProxyUrl(c.getVideoCid(), c.getVideoFilename());
            }
            cardDtos.add(new CardDtos.publicCardResponse(
                    c.getId(),
                    c.getTitle(),
                    c.getDescription(),
                    card.getPackName(),
                    idol.getName(),
                    c.getAuthorName(),
                    c.getAuthorId(),
                    ipfsService.toIpfsUrl(c.getImgCid(), c.getImgFilename()),
                    videoUrl,
                    card.getSellCount(),
                    card.getRevealCount() == null ? 0 : card.getRevealCount().intValue(),
                    c.getCreatedAt()
            ));
        });

        return cardDtos;
    }
}
