package com.ssafy.backend.controller;

import com.ssafy.backend.domain.Group;
import com.ssafy.backend.dto.GroupIdolDtos;
import com.ssafy.backend.security.UserPrincipal;
import com.ssafy.backend.service.GroupService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/group")
@RequiredArgsConstructor
public class GroupController {
    // 추후 작성 예정 (아래 쿼리문 참고해서 더미데이터 삽입)
    // INSERT INTO "groups"("id","created_at","provider_id","name","description") VALUES(1,'2025-09-20 18:12:15',1,'aespa','현존 최강 아이돌 에스파임');

    private final GroupService groupService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createGroup(@RequestPart("meta") GroupIdolDtos.GroupCreateRequest groupCreateRequest,
                                         @RequestPart(value = "cover", required = false) MultipartFile cover,
                                         @AuthenticationPrincipal UserPrincipal principal) throws IOException {

        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());

        return ResponseEntity.ok(groupService.create(groupCreateRequest, cover, userId));
    }

    @GetMapping("")
    public ResponseEntity<?> getGroups() {
        return ResponseEntity.ok(groupService.getAllGroups());

    }

    @GetMapping("/me")
    public ResponseEntity<?> getMyGroups(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(java.util.Map.of("message", "Unauthenticated"));
        }

        Integer userId = Integer.valueOf(principal.getUserId());
        return ResponseEntity.ok(groupService.getGroups(userId));

    }

    @DeleteMapping("/{groupId}")
    public ResponseEntity<?> deleteGroup(@PathVariable Integer groupId) {
        try{
            groupService.delete(groupId);
            return ResponseEntity.ok().build();
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }


}
