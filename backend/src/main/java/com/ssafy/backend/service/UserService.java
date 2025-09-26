package com.ssafy.backend.service;

import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.IPFS.IpfsProxyController;
import com.ssafy.backend.blockchain.*;
import com.ssafy.backend.domain.*;
import com.ssafy.backend.dto.UserDtos;
import com.ssafy.backend.enums.ListingStatus;
import com.ssafy.backend.enums.OfferStatus;
import com.ssafy.backend.enums.Role;
import com.ssafy.backend.repository.*;
import com.ssafy.backend.s3.S3StorageService;
import com.ssafy.backend.s3.S3UrlService;
import com.ssafy.backend.kms.KmsService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {
    private static final Logger log = LoggerFactory.getLogger(UserService.class);
    private final UserRepository userRepository;
    private final NftRepository nftRepository;
    private final CardRepository cardRepository;
    private final WalletGenerator walletGenerator;
    private final PolygonTransfer polygonTransfer;
    private final S3StorageService s3StorageService;
    private final S3UrlService s3UrlService;
    private final SoboruWalletRepository SoboruWalletRepository;
    private final TransactionRepository transactionRepository;
    private final KmsService kmsService;
    private final IPFSService ipfsService;
    private final IdolRepository idolRepository;

    private static final int RECENT_LIMIT = 20;
    private final ListingRepository listingRepository;
    private final OfferRepository offerRepository;
    private final IpfsProxyController ipfsProxyController;

    @Transactional
    public UserDtos.UserResponse create(UserDtos.CreateUserRequest request) {
        if (userRepository.existsByEmailAndProvider(request.email(), request.provider())) {
            throw new DataIntegrityViolationException("Email or Provider already exists");
        }

        WalletInfo wallet;
        try { wallet = walletGenerator.createWallet(); }
        catch (Exception e) { throw new IllegalStateException("지갑 생성 실패", e); }

        User saved = userRepository.save(User.builder()
            .name(request.name())
            .email(request.email())
            .provider(request.provider())
            .role(Role.USER)
            .profileImageBucket(null)
            .profileImageKey(null)
            .walletAddress(wallet.getAddress())
            .walletPrivateKey(kmsService.encrypt(wallet.getPrivateKey()))
            .build());

        // 2) 소보로 지갑 생성 (중복 방지)
        if (!SoboruWalletRepository.existsByUserId(saved.getId())) {
            SoboruWallets soboruwallet = SoboruWallets.builder()
                .userId(saved.getId())
                .balance(BigDecimal.valueOf(50000)) // 초기 잔액 0
                .build();
            try {
                SoboruWalletRepository.save(soboruwallet);
            } catch (DataIntegrityViolationException dup) {
                // 유니크 제약 충돌 → 다른 트랜잭션이 이미 생성한 경우
                log.warn("Wallet already created concurrently for userId={}", saved.getId(), dup);
            }
        }

        try {
            polygonTransfer.basicFunds(wallet.getAddress());
        } catch (Exception e) {
            log.error("Failed to transfer basic funds to new wallet: {}", wallet.getAddress(), e);
            throw new IllegalStateException("기초 자본 송금 실패", e);
        }
        
        return toResponse(saved);
    }

    @Transactional
    public UserDtos.UserResponse update(Integer userId, MultipartFile file, UserDtos.UpdateUserRequest req) throws IOException {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        String newEmail = req.email() != null ? req.email() : user.getEmail();

        var ref = (file != null && !file.isEmpty()) ? s3StorageService.uploadProfileImage(file) : null;

        String bucket = ref != null ? ref.bucket() : user.getProfileImageBucket();
        String key = ref != null ? ref.key() : user.getProfileImageKey();

        User updated = User.builder()
            .id(userId)
            .name(req.name() != null ? req.name() : user.getName())
            .email(newEmail)
            .walletAddress(user.getWalletAddress())
            .walletPrivateKey(user.getWalletPrivateKey())
            .profileImageBucket(bucket)
            .profileImageKey(key)
            .role(user.getRole())
            .provider(user.getProvider())
            .build();

        userRepository.save(updated);
        return toResponse(updated);
    }


    private UserDtos.UserResponse toResponse(User u) {
        return new UserDtos.UserResponse(
            u.getId(),
            u.getName(),
            u.getEmail(),
            u.getRole() != null ? u.getRole().name() : null,
            s3UrlService.presignedGet(u.getProfileImageBucket(), u.getProfileImageKey(), Duration.ofMinutes(30)),
            u.getProvider() != null ? u.getProvider().name() : null,
            u.getWalletAddress()
        );
    }

    public void delete(Integer userId) {
        User u = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        if (listingRepository.existsActiveBySellerId(userId)) {
            throw new IllegalStateException("활성 리스팅이 있어 유저를 삭제할 수 없습니다.");
        }

        if (offerRepository.existsActiveByUserId(userId, OfferStatus.PENDING)) {
            throw new IllegalStateException("진행 중인 오퍼가 있어 유저를 삭제할 수 없습니다.");
        }
        User tombstone = u.toBuilder()
                .name(u.getName() != null ? u.getName() : "삭제된 사용자")
                .profileImageBucket(u.getProfileImageBucket())
                .profileImageKey(u.getProfileImageKey())
                .email(null)
                .provider(null)
                .walletAddress(null)
                .walletPrivateKey(null)
                .role(Role.USER)
                .build();

        userRepository.save(tombstone);
    }

    @Transactional
    public UserDtos.UserDetailResponse getUserDetail(Integer userId) throws Exception {

        User u = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        // DB기반 블록체인 NFT 목록 조회
        // List<Long> verifiedIds = nftService.verifyUserNfts(userId);
        // List<NftDtos.MyPage> nftOverviews = nftRepository.findNftOverviewByIds(verifiedIds);
    
        // List<UserDtos.UserDetailResponse.UserNft> nftDtos = nftOverviews.stream()
        //         .map(n -> new UserDtos.UserDetailResponse.UserNft(
        //                 n.id(),
        //                 n.title(),
        //                 n.idolName(),
        //                 n.authorName(),
        //                 n.serialNum(),
        //                 ipfsService.toIpfsUrl(n.imgCid(), n.imgFilename())
        //         ))
        //         .toList();

        // DB기반 NFT 목록 조회
        List<NFT> nfts = nftRepository.findByOwnerIdOrderByCreatedAtDesc(userId);

        Set<Integer> cardIds = nfts.stream()
            .map(NFT::getCardId)
            .filter(Objects::nonNull)
            .map(Long::intValue)
            .collect(Collectors.toSet());

        Map<Integer, Card> cardMap = cardRepository.findAllById(cardIds).stream()
            .collect(Collectors.toMap(Card::getId, Function.identity()));



        List<UserDtos.UserDetailResponse.UserNft> nftDtos = nfts.stream()
            .map(n -> {
                boolean is_sell = listingRepository.existsByNftAndStatus(n, ListingStatus.ACTIVE);
                List<Listing> listings = listingRepository.findActiveByNftId(n.getId(),ListingStatus.ACTIVE, new Timestamp(System.currentTimeMillis()));
                Card c = null;

                Long listingId = listings.isEmpty() ? null : listings.get(0).getId();

                if (n.getCardId() != null) {
                    c = cardMap.get(n.getCardId().intValue());
                }
                String videoUrl = null;
                if (c.getVideoCid() != null && c.getVideoFilename() != null) {
                    videoUrl = ipfsProxyController.buildProxyUrl(c.getVideoCid(), c.getVideoFilename());
                }
                Idol idol = idolRepository.findById(Long.valueOf(c.getIdolId())).orElseThrow(() -> new EntityNotFoundException("Idol not found: "));
                return new UserDtos.UserDetailResponse.UserNft(
                    n.getId() != null ? n.getId() : null,
                    c.getId(),
                    listingId,
                    c != null ? c.getTitle() : null,
                        idol.getName(),
                    c != null ? c.getAuthorName() : null,
                    n.getSerialNum(),
                    ipfsService.toIpfsUrl(c.getImgCid(),c.getImgFilename()),
                        videoUrl,
                        listingId != null ? "SALE" : "NOT_SALE"
                );
            })
            .toList();

        SoboruWallets wallet = SoboruWalletRepository.findByUserIdForUpdate(userId)
                .orElseThrow(() -> new IllegalArgumentException("wallet not found"));


        return new UserDtos.UserDetailResponse(
                u.getId(),
                u.getName(),
                u.getEmail(),
                s3UrlService.presignedGet(u.getProfileImageBucket(), u.getProfileImageKey(), Duration.ofMinutes(30)),
                u.getRole(),
                u.getProvider(),
                u.getWalletAddress(),
                wallet==null? 0:wallet.getBalance().intValue(),
                u.getCreatedAt(),
                nftDtos
        );
    }

    @Transactional
    public UserDtos.UserSummaryResponse getUserSummary(Integer userId) {
        User u = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        SoboruWallets wallet = SoboruWalletRepository.findByUserIdForUpdate(userId)
                .orElseThrow(() -> new IllegalArgumentException("wallet not found"));

        return new UserDtos.UserSummaryResponse(
                u.getId(),
                u.getName(),
                u.getEmail(),
                s3UrlService.presignedGet(u.getProfileImageBucket(), u.getProfileImageKey(), Duration.ofMinutes(30)),
                wallet==null? 0:wallet.getBalance().intValue()
        );
    }

    @Transactional
    public UserDtos.ProvidersResponse getProviders() {
        var items = userRepository.findByRole(Role.PROVIDER).stream()
                .map(u -> new UserDtos.ProvidersResponse.ProviderItem(
                        u.getId(),
                        u.getName(),
                        s3UrlService.presignedGet(u.getProfileImageBucket(), u.getProfileImageKey(), Duration.ofMinutes(30)),
                        u.getCreatedAt()
                ))
                .toList();
        return new UserDtos.ProvidersResponse(items);
    }

    @Transactional
    public String getUserWalletPrivateKey(Integer userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));
        return kmsService.decrypt(user.getWalletPrivateKey());
    }


    @Transactional
    public UserDtos.UserResponse updateProfileImage(Integer userId, MultipartFile file) throws Exception {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        var ref = s3StorageService.uploadProfileImage(file);

        User updated = User.builder()
                .id(userId)
                .name(user.getName())
                .email(user.getEmail())
                .walletAddress(user.getWalletAddress())
                .walletPrivateKey(user.getWalletPrivateKey())
                .profileImageBucket(ref.bucket())
                .profileImageKey(ref.key())
                .provider(user.getProvider())
                .role(user.getRole())
                .build();

        userRepository.save(updated);
        return toResponse(updated);
    }

    public List<UserDtos.UserResponse> getAllUsers() {
        List<User> users = userRepository.findAll();

        List<UserDtos.UserResponse> userDtos = new ArrayList<>();

        users.forEach(user -> userDtos.add(new UserDtos.UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole() != null ? user.getRole().name() : null,
                s3UrlService.presignedGet(user.getProfileImageBucket(), user.getProfileImageKey(), Duration.ofMinutes(30)),
                user.getProvider() != null ? user.getProvider().name() : null,
                user.getWalletAddress()
                )));
        return userDtos;
    }

    public UserDtos.UserResponse changeRole(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));


        if (user.getRole() == Role.PROVIDER) {
            return toResponse(user);
        }

        User updated = userRepository.save(
                user.toBuilder().role(Role.PROVIDER).build()
        );
        return toResponse(updated);

    }

    public UserDtos.UserRecentTransactionsSimpleResponse getUserRecent(Integer userId) {
        List<Transaction> top =
                transactionRepository.findRecentCompletedTopNByUser(userId, PageRequest.of(0, RECENT_LIMIT));

        List<UserDtos.UserRecentTransactionsSimpleResponse.Item> items = new ArrayList<>();

        for (Transaction t : top) {
            NFT nft = t.getNft();
            Card card = cardRepository.findById(nft.getCardId());

            String imgUrl = ipfsService.toIpfsUrl(card.getImgCid(), card.getImgFilename());
            String tradeRole = t.getBuyer().getId().equals(userId) ? "BUY" : "SELL";
            String serial = nft.getSerialNum() == null ? null : nft.getSerialNum().toString();
            Long price = (t.getPrice() == null) ? null : t.getPrice().longValue();

            UserDtos.UserRecentTransactionsSimpleResponse.Item item =
                    new UserDtos.UserRecentTransactionsSimpleResponse.Item(
                            t.getId(),
                            imgUrl,
                            card.getTitle(),
                            serial,
                            tradeRole,
                            price,
                            t.getCreatedAt()
                    );
            items.add(item);
        }

        return new UserDtos.UserRecentTransactionsSimpleResponse(items);
    }

    private static final ZoneId DEFAULT_ZONE = ZoneId.of("Asia/Seoul");
    private static final BigDecimal DAILY_AMOUNT = new BigDecimal("10000");

    @Transactional
    public UserDtos.CheckinResponse checkin(Integer userId, ZoneId userZoneOpt) {
        ZoneId zone = userZoneOpt != null ? userZoneOpt : DEFAULT_ZONE;
        LocalDate today = LocalDate.now(zone);

        int updated = SoboruWalletRepository.addDailyBonusIfEligible(userId, DAILY_AMOUNT, today);
        boolean granted = (updated == 1);

        ZonedDateTime nextEligibleAt = today.plusDays(1).atStartOfDay(zone);

        String message = granted ? "granted" : "duplicate";
        return new UserDtos.CheckinResponse(today, granted, message, nextEligibleAt.toOffsetDateTime().toString());
    }

}
