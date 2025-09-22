package com.ssafy.backend.controller;

import com.ssafy.backend.dto.PackDtos;
import com.ssafy.backend.dto.PackOrderDtos;
import com.ssafy.backend.security.UserPrincipal;
import com.ssafy.backend.service.PackService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;

@Tag(name = "Pack", description = "팩 생성/조회/오픈")
@RestController
@RequestMapping("/pack")
@RequiredArgsConstructor
public class PackController {
    private final PackService packService;

    @Operation(summary = "팩 생성 (커버 업로드 포함)")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> create(
            @RequestPart("meta") PackDtos.CreatePackRequest request,
            @RequestPart(value = "cover", required = false) MultipartFile coverImage
    ) throws IOException {
        var response = packService.create(request, coverImage);
        return ResponseEntity.ok(response);
    }

    @Operation(summary = "팩 목록 조회", description = "`status`, `limit` 쿼리 제공")
    @GetMapping
    public ResponseEntity<?> getPacks(@RequestParam(required = false) String status,
                                      @RequestParam(required = false) Integer limit){
        return ResponseEntity.ok()
                .header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
                .header("Pragma", "no-cache")
                .body(packService.getPacks(status, limit));
    }

    @Operation(summary = "팩 상세 조회")
    @GetMapping("/{packId}")
    public ResponseEntity<?> getPackDetail(@PathVariable("packId") Integer packId){
        return ResponseEntity.ok()
                .header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
                .header("Pragma", "no-cache")
                .body(packService.getPackDetail(packId));
    }

    @Operation(summary = "남은 개수 조회")
    @GetMapping("/count/{packId}")
    public ResponseEntity<?> getRemainingCount(@PathVariable("packId") Integer packId, @AuthenticationPrincipal UserPrincipal principal){
        if (packId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "MISSING_PACK_ID");
        }

        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());

        PackOrderDtos.PackRemainingCountResponse resp = packService.getRemainingCount(userId, packId);
        return ResponseEntity.ok(resp);
    }
}
