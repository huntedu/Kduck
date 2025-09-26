package com.ssafy.backend.controller;

import com.ssafy.backend.blockchain.WalletGenerator;
import com.ssafy.backend.dto.UserDtos;
import com.ssafy.backend.security.UserPrincipal;
import com.ssafy.backend.service.UserService;
import com.ssafy.backend.kms.KmsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import software.amazon.awssdk.services.kms.model.DecryptRequest;
import software.amazon.awssdk.services.kms.model.DecryptResponse;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
@Tag(name="User Controller ", description = "User CRUD API 엔드포인트")
public class UserController {
    private final UserService userService;
    private final WalletGenerator walletGenerator;
    private final KmsService kmsService;

    @GetMapping
    @Operation(summary = "전체 유저 조회")
    public ResponseEntity<?> getUsers(){
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/{userId}")
    @Operation(summary = "유저 상세 정보")
    public ResponseEntity<?> getUserDetail(@PathVariable Integer userId) throws Exception {
        // NftSerivce
        return ResponseEntity.ok(userService.getUserDetail(userId));
    }

    @GetMapping("/{userId}/summary")
    @Operation(summary = "모달용 유저 요약 정보")
    public ResponseEntity<UserDtos.UserSummaryResponse> getUserSummary(@PathVariable Integer userId) {
        return ResponseEntity.ok(userService.getUserSummary(userId));
    }

    @GetMapping("/provider")
    @Operation(summary = "기획사 정보 조회")
    public ResponseEntity<?> getProviders() {
        return ResponseEntity.ok(userService.getProviders());
    }

    @PostMapping
    @Operation(summary = "유저 생성")
    public ResponseEntity<?> create(@RequestBody UserDtos.CreateUserRequest request) {
        UserDtos.UserResponse created = userService.create(request);
        return ResponseEntity.ok().body(created);
    }

    @PatchMapping(path = "/{userId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "유저 정보 수정")
    public ResponseEntity<?> update(@PathVariable Integer userId, @RequestPart(value = "file", required = false) MultipartFile file, @RequestPart UserDtos.UpdateUserRequest meta) throws IOException {
        UserDtos.UserResponse updated = userService.update(userId, file, meta);
        return ResponseEntity.ok().body(updated);
    }

    @DeleteMapping("/{userId}")
    @Operation(summary = "유저 삭제")
    public ResponseEntity<?> delete(@PathVariable Integer userId) {
        Map<String, Object> body = new HashMap<>();
        try {
            userService.delete(userId);
            body.put("code", 200);
            body.put("message", "유저가 정상적으로 삭제되었습니다.");
            return ResponseEntity.ok(body);

        } catch (EntityNotFoundException e) {
            body.put("code", 404);
            body.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);

        } catch (IllegalStateException e) { // 활성 리스팅/오퍼 등으로 삭제 불가
            body.put("code", 409); // Conflict
            body.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(body);

        } catch (Exception e) { // 알 수 없는 예외
            body.put("code", 500);
            body.put("message", "서버 내부 오류가 발생했습니다.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
        }
    }

    @PatchMapping(value = "/{userId}/profile-image")
    @Operation(summary = "프로필 이미지 교체(S3 업로드 후 유저 이미지 정보만 업데이트)")
    public ResponseEntity<UserDtos.UserResponse> replaceProfileImage(
            @PathVariable Integer userId,
            @RequestParam("file") MultipartFile file
    ) throws Exception {
        return ResponseEntity.ok(userService.updateProfileImage(userId, file));
    }

    @PatchMapping("/{userId}/role-provider")
    @Operation(summary = "유저 ROLE 변경 (→ PROVIDER)")
    public ResponseEntity<UserDtos.UserResponse> changeRole(
            @PathVariable Integer userId
    ) {
        return ResponseEntity.ok(userService.changeRole(userId));
    }

    @Operation(summary = "유저 최근 거래(간략)")
    @GetMapping("/transaction/{userId}")
    public ResponseEntity<UserDtos.UserRecentTransactionsSimpleResponse> getUserRecent(
            @PathVariable Integer userId
    ) {
        return ResponseEntity.ok(userService.getUserRecent(userId));
    }

    @PostMapping("/decrypt")
    public String decrypt(@RequestBody String encryptedValue) {
        // 암호문 그대로 바디에 보내면 복호화해서 리턴
        return kmsService.decrypt(encryptedValue);
    }

    @PostMapping("/checkin")
    public ResponseEntity<?> checkin(@AuthenticationPrincipal UserPrincipal principal, @RequestHeader(value = "X-Timezone", required = false) String tzHeader) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());
        ZoneId zone = tzHeader != null ? ZoneId.of(tzHeader) : null;
        UserDtos.CheckinResponse resp = userService.checkin(userId, zone);

        if (resp.granted()) {
            return ResponseEntity.ok(resp);
        } else {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "code", "CHECKIN_DUPLICATE",
                    "message", "이미 오늘 출석 보상을 수령했습니다."
            ));
        }

    }
}
