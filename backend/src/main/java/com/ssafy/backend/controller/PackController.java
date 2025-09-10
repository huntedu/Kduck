package com.ssafy.backend.controller;

import com.ssafy.backend.dto.PackDtos;
import com.ssafy.backend.service.PackService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/pack")
@RequiredArgsConstructor
public class PackController {
    private final PackService packService;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody PackDtos.CreatePackRequest request){
        PackDtos.PackResponse response = packService.create(request);
        return  ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<?> getPacks(@RequestParam(required = false) String status,
                                      @RequestParam(required = false) Integer limit){
        return ResponseEntity.ok(packService.getPacks(status, limit));
    }

    @GetMapping("/{packId}")
    public ResponseEntity<?> getPackDetail(@PathVariable("packId") Integer packId){
        return ResponseEntity.ok(packService.getPackDetail(packId));
    }
}
