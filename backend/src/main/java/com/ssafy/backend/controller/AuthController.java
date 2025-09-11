package com.ssafy.backend.controller;

import com.ssafy.backend.domain.User;
import com.ssafy.backend.dto.UserDtos;
import com.ssafy.backend.repository.UserRepository;
import com.ssafy.backend.s3.S3UrlService;
import com.ssafy.backend.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name="Auth Controller", description="세션 기반 소셜 로그인/로그아웃/사용자 정보")
public class AuthController {
    private final UserRepository userRepository;
    private final S3UrlService s3UrlService;
    @Operation(summary = "구글 로그인 시작")
    @GetMapping("/login/google")
    @ResponseStatus(HttpStatus.FOUND)
    public ResponseEntity<?> loginGoogle(jakarta.servlet.http.HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.FOUND)
                .header(HttpHeaders.LOCATION, req.getContextPath() + "/oauth2/authorization/google")
                .build();
    }

    @Operation(summary = "카카오 로그인 시작")
    @GetMapping("/login/kakao")
    @ResponseStatus(HttpStatus.FOUND)
    public ResponseEntity<?> loginKakao(jakarta.servlet.http.HttpServletRequest req) {
        return ResponseEntity.status(HttpStatus.FOUND)
                .header(HttpHeaders.LOCATION, req.getContextPath() +"/oauth2/authorization/kakao")
                .build();
    }

    @Operation(summary = "현재 로그인한 사용자 정보")
    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());
        User u = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        String profileUrl = s3UrlService.presignedGet(u.getProfileImageBucket(), u.getProfileImageKey(), Duration.ofMinutes(30));

        UserDtos.UserResponse res = new UserDtos.UserResponse(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getRole() != null ? u.getRole().name() : null,
                profileUrl,
                u.getProvider() != null ? u.getProvider().name() : null,
                u.getWalletAddress()
        );

        return ResponseEntity.ok(res);
    }
}