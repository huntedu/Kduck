package com.ssafy.backend.controller;

import com.ssafy.backend.dto.CardDtos;
import com.ssafy.backend.service.CardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Tag(name = "Card", description = "카드 생성/조회/삭제")
@RestController
@RequiredArgsConstructor
@RequestMapping("/card")
public class CardController {
    private final CardService cardService;

    @Operation(
            summary = "카드 생성 (메타 + 이미지/영상 업로드)",
            description = "multipart/form-data로 meta(JSON), cover(이미지), video(영상)을 업로드합니다."
    )
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> create(
            @RequestPart("meta") CardDtos.CreateCardRequest request,
            @RequestPart(value = "cover", required = false) MultipartFile coverImage,
            @RequestPart(value = "video", required = false) MultipartFile video
    ) throws Exception {
        var response = cardService.create(request, coverImage, video);
        return ResponseEntity.ok(response);
    }

    @Operation(summary = "카드 목록 조회")
    @GetMapping
    public ResponseEntity<?> getCards(){
        return ResponseEntity.ok(cardService.getCards());
    }

    @Operation(summary = "카드 상세 조회")
    @GetMapping("/{cardId}")
    public ResponseEntity<?> getCardById(@PathVariable("cardId") Integer cardId){
        return ResponseEntity.ok(cardService.getCardById(cardId));
    }

    @Operation(summary = "카드 삭제")
    @DeleteMapping("/{cardId}")
    public ResponseEntity<?> deleteCardById(@PathVariable("cardId") Integer cardId) throws Exception {
        cardService.deleteCardById(cardId);
        return ResponseEntity.ok().build();
    }

    @Operation(summary = "공개 카드 목록 조회", description = "공개 상태 카드만 반환")
    @GetMapping("/public")
    public ResponseEntity<?> getPublicCards(){
        return ResponseEntity.ok(cardService.getPublicCards());
    }
}
