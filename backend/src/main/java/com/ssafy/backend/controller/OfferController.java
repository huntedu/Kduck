package com.ssafy.backend.controller;

import com.ssafy.backend.dto.OfferDtos;
import com.ssafy.backend.service.OfferService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/offer")
@RequiredArgsConstructor
public class OfferController {
    private final OfferService offerService;

    @PostMapping("/nft")
    private ResponseEntity<?> createNftOffer(@RequestBody OfferDtos.CreateNftOfferRequest request){
        OfferDtos.OfferResponse created = offerService.createNftOffer(request);
        return  ResponseEntity.ok().body(created);
    }

    @PostMapping("/card")
    private ResponseEntity<?> createCardOffer(@RequestBody OfferDtos.CreateCardOfferRequest request){
        List<OfferDtos.OfferResponse> created = offerService.createCardOffer(request);
        return  ResponseEntity.ok().body(created);
    }

}
