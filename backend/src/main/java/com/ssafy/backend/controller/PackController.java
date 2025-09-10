package com.ssafy.backend.controller;

import com.ssafy.backend.dto.PackDtos;
import com.ssafy.backend.service.PackService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
}
