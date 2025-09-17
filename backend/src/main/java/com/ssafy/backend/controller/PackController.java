package com.ssafy.backend.controller;

import com.ssafy.backend.dto.PackDtos;
import com.ssafy.backend.service.PackService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/pack")
@RequiredArgsConstructor
public class PackController {
    private final PackService packService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> create(
            @RequestPart("meta") PackDtos.CreatePackRequest request,
            @RequestPart(value = "cover", required = false) MultipartFile coverImage
    ) throws IOException {
        var response = packService.create(request, coverImage);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<?> getPacks(@RequestParam(required = false) String status,
                                      @RequestParam(required = false) Integer limit){
        return ResponseEntity.ok()
                .header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
                .header("Pragma", "no-cache")
                .body(packService.getPacks(status, limit));
    }

    @GetMapping("/{packId}")
    public ResponseEntity<?> getPackDetail(@PathVariable("packId") Integer packId){
        return ResponseEntity.ok()
                .header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
                .header("Pragma", "no-cache")
                .body(packService.getPackDetail(packId));
    }
}
