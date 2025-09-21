package com.ssafy.backend.controller;

import com.ssafy.backend.IPFS.IPFSService;
import com.ssafy.backend.domain.SoboruWallets;
import com.ssafy.backend.domain.User;
import com.ssafy.backend.dto.NftDtos;
import com.ssafy.backend.dto.UserDtos;
import com.ssafy.backend.repository.NftRepository;
import com.ssafy.backend.repository.SoboruWalletRepository;
import com.ssafy.backend.repository.UserRepository;
import com.ssafy.backend.s3.S3UrlService;
import com.ssafy.backend.security.UserPrincipal;
import com.ssafy.backend.service.NftService;
import com.ssafy.backend.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Duration;
import java.util.List;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name="Auth Controller", description="세션 기반 소셜 로그인/로그아웃/사용자 정보")
public class AuthController {
    private final UserRepository userRepository;
    private final S3UrlService s3UrlService;
    private final NftService nftService;
    private final NftRepository nftRepository;
    private final IPFSService ipfsService;
    private final SoboruWalletRepository soboruWalletRepository;
    private final UserService userService;

    @Operation(summary = "구글 로그인 시작")
    @GetMapping("/login/google")
    @ResponseStatus(HttpStatus.FOUND)
    public ResponseEntity<?> loginGoogle(jakarta.servlet.http.HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.FOUND)
                .header(HttpHeaders.LOCATION,  "/api/oauth2/authorization/google")
                .build();
    }

    @Operation(summary = "카카오 로그인 시작")
    @GetMapping("/login/kakao")
    @ResponseStatus(HttpStatus.FOUND)
    public ResponseEntity<?> loginKakao(jakarta.servlet.http.HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.FOUND)
                .header(HttpHeaders.LOCATION, "/api/oauth2/authorization/kakao")
                .build();
    }

    @Operation(summary = "현재 로그인한 사용자 정보")
    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal UserPrincipal principal) throws Exception {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());
        User u = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        String profileUrl = s3UrlService.presignedGet(u.getProfileImageBucket(), u.getProfileImageKey(), Duration.ofMinutes(30));

        List<Long> verifiedIds = nftService.verifyUserNfts(userId);
        List<NftDtos.MyPage> nftOverviews = nftRepository.findNftOverviewByIds(verifiedIds);

        List<UserDtos.UserDetailResponse.UserNft> nftDtos = nftOverviews.stream()
                .map(n -> new UserDtos.UserDetailResponse.UserNft(
                        n.id(),
                        n.title(),
                        n.idolName(),
                        n.authorName(),
                        n.serialNum(),
                        ipfsService.toIpfsUrl(n.imgCid(), n.imgFilename())
                ))
                .toList();

        SoboruWallets wallet = soboruWalletRepository.findByUserIdForUpdate(userId)
                .orElseThrow(() -> new IllegalArgumentException("wallet not found"));

        UserDtos.UserDetailResponse response = new UserDtos.UserDetailResponse(
                u.getId(),
                u.getName(),
                u.getEmail(),
                profileUrl,
                u.getRole(),
                u.getProvider(),
                u.getWalletAddress(),
                wallet==null? 0:wallet.getBalance().intValue(),
                u.getCreatedAt(),
                nftDtos
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/me/summary")
    @Operation(summary = "모달용 유저 요약 정보")
    public ResponseEntity<?> getUserSummary(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());

        return ResponseEntity.ok(userService.getUserSummary(userId));
    }
}