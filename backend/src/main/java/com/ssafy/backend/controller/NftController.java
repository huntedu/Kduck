package com.ssafy.backend.controller;

import com.ssafy.backend.dto.NftDtos;
import com.ssafy.backend.dto.NftOwnerDto;
import com.ssafy.backend.service.NftOwnerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "NFT", description = "NFT 및 소유자 정보")
@RestController
@RequestMapping("/nfts")
@RequiredArgsConstructor
public class NftController {

    private final NftOwnerService svc;

    @Operation(summary = "카드별 NFT 소유자 목록 조회")
    @GetMapping("/cards/{cardId}/owners")
    public List<NftDtos.NftOwnerResponse> owners(@PathVariable Long cardId) {
        return svc.listOwnersByCard(cardId);
    }
}
