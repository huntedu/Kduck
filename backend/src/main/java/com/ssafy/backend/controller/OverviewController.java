package com.ssafy.backend.controller;

import com.ssafy.backend.service.OverviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/overview")
@RequiredArgsConstructor
public class OverviewController {

    private final OverviewService overviewService;

    @GetMapping("/kpi")
    public ResponseEntity<?> getKpi() {
        return ResponseEntity.ok(overviewService.getKpi());
    }
}
