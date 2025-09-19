package com.ssafy.backend.controller;

import com.ssafy.backend.dto.CardDtos;
import com.ssafy.backend.service.CardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
@RequestMapping("/card")
public class CardController {
    private final CardService cardService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> create(
            @RequestPart("meta") CardDtos.CreateCardRequest request,
            @RequestPart(value = "cover", required = false) MultipartFile coverImage,
            @RequestPart(value = "video", required = false) MultipartFile video
    ) throws Exception {
        var response = cardService.create(request, coverImage, video);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<?> getCards(){
        return ResponseEntity.ok(cardService.getCards());
    }

    @GetMapping("/{cardId}")
    public ResponseEntity<?> getCardById(@PathVariable("cardId") Integer cardId){
        return ResponseEntity.ok(cardService.getCardById(cardId));
    }

    @DeleteMapping("/{cardId}")
    public ResponseEntity<?> deleteCardById(@PathVariable("cardId") Integer cardId) throws Exception {
        cardService.deleteCardById(cardId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/public")
    public ResponseEntity<?> getPublicCards(){
        return ResponseEntity.ok(cardService.getPublicCards());
    }
}
