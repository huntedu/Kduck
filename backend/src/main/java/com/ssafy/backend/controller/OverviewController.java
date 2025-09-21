package com.ssafy.backend.controller;

import com.ssafy.backend.service.OverviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Overview", description = "대시보드 지표")
@RestController
@RequestMapping("/overview")
@RequiredArgsConstructor
public class OverviewController {

    private final OverviewService overviewService;

    @Operation(summary = "KPI 조회", description = "전체 리스팅 수, 전체 트랜잭션 수, NFT 테이블의 user_id DISTINCT 개수 반환")
    @GetMapping("/kpi")
    public ResponseEntity<?> getKpi() {
        return ResponseEntity.ok(overviewService.getKpi());
    }
}
