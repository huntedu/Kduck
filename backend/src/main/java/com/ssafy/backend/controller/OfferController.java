package com.ssafy.backend.controller;

import com.ssafy.backend.dto.OfferDtos;
import com.ssafy.backend.security.UserPrincipal;
import com.ssafy.backend.service.OfferService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.nio.file.AccessDeniedException;
import java.util.List;
import java.util.Map;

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

    @GetMapping("/receive")
    private ResponseEntity<?> getReceivedOffers(@AuthenticationPrincipal UserPrincipal principal){
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());

        List<OfferDtos.OfferTradeResponse> list = offerService.getReceivedOffers(userId);

        return ResponseEntity.ok().body(list);
    }



    @GetMapping("/sent")
    private ResponseEntity<?> getSentOffers(@AuthenticationPrincipal UserPrincipal principal){
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());

        List<OfferDtos.OfferTradeResponse> list = offerService.getSentOffers(userId);

        return ResponseEntity.ok().body(list);

    }



    @PostMapping("/accept/{offerId}")
    private ResponseEntity<?> acceptOffer(@PathVariable Integer offerId, @AuthenticationPrincipal UserPrincipal principal) throws Exception {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());
        try {
            OfferDtos.OfferResponse resp = offerService.acceptOffer(offerId, userId);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
        }
    }
    @PostMapping(
            "/{offerId}/reject")
    public ResponseEntity<?> rejectOffer(
            @PathVariable Integer offerId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());

        try {
            OfferDtos.OfferResponse resp = offerService.rejectOffer(offerId, userId);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{offerId}/cancel")
    public ResponseEntity<?> cancelOffer(
            @PathVariable Integer offerId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());

        try {
            OfferDtos.OfferResponse resp = offerService.cancelOffer(offerId, userId);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage()));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", e.getMessage()));
        }
    }
//    @GetMapping("/receive/{userId}")
//    private ResponseEntity<?> getReceivedOffers(@PathVariable("userId") Integer userId){
//        List<OfferDtos.OfferReceivedResponse> list = offerService.getReceivedOffers(userId);
//
//        return ResponseEntity.ok().body(list);
//    }
//    @GetMapping("/sent/{userId}")
//    private ResponseEntity<?> getReceivedOffers(@PathVariable("userId") Integer userId){
//        List<OfferDtos.OfferTradeResponse> list = offerService.getSentOffers(userId);
//
//        return ResponseEntity.ok().body(list);
//    }
//    @PostMapping("/accept/{offerId}")
//    private ResponseEntity<?> acceptOffer(@PathVariable Integer offerId, @RequestParam(name = "userId") Integer userId) throws Exception {
//
//        try {
//            OfferDtos.OfferResponse resp = offerService.acceptOffer(offerId, userId);
//            return ResponseEntity.ok(resp);
//        } catch (IllegalArgumentException e) {
//            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
//        } catch (AccessDeniedException e) {
//            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
//        }
//    }
//
//    @PostMapping("/reject/{offerId}")
//    private ResponseEntity<?> rejectOffer(@PathVariable Integer offerId, @RequestParam Integer userId  ) throws Exception{
//        try {
//            OfferDtos.OfferResponse resp = offerService.rejectOffer(offerId, userId);
//            return ResponseEntity.ok(resp);
//        } catch (IllegalArgumentException e) {
//            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
//        }
//    }
//
//    @DeleteMapping("/cancel/{offerId}")
//    private ResponseEntity<?> cancelOffer(@PathVariable Integer offerId, @RequestParam Integer userId ){
//        try {
//            OfferDtos.OfferResponse resp = offerService.cancelOffer(offerId, userId);
//            return ResponseEntity.ok(resp);
//        } catch (IllegalArgumentException e) {
//            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
//        } catch (AccessDeniedException e) {
//            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
//        }
//    }
}
