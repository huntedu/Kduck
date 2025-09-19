package com.ssafy.backend.controller;

import com.ssafy.backend.dto.NftOwnerDto;
import com.ssafy.backend.service.NftOwnerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/nfts")
@RequiredArgsConstructor
public class NftController {

    private final NftOwnerService svc;

    // 전체 소유자 목록
    @GetMapping("/cards/{cardId}/owners")
    public List<NftOwnerDto> owners(@PathVariable Long cardId) {
        return svc.listOwnersByCard(cardId);
    }
}
