package com.ssafy.backend.controller;

import com.ssafy.backend.dto.CardDtos;
import com.ssafy.backend.service.CardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/card")
public class CardController {
    private final CardService cardService;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody CardDtos.CreateCardRequest request) {
        CardDtos.CardResponse response = cardService.create(request);
        return ResponseEntity.ok(response);
    }
}
