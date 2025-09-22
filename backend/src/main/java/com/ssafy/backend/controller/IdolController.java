package com.ssafy.backend.controller;

import com.ssafy.backend.dto.GroupIdolDtos;
import com.ssafy.backend.security.UserPrincipal;
import com.ssafy.backend.service.IdolService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequiredArgsConstructor
@RequestMapping("/idol")
public class IdolController {
    // 추후 작성 예정 (임시로 아래 SQL문 남겨둠)
    // INSERT INTO "idols"("id","created_at","group_id","name","description") VALUES(1,'2025-09-20 18:14:12',1,'WINTER','사랑스러');
    // INSERT INTO "idols"("id","group_id","created_at","description","name") VALUES(2,1,'2025-09-20 18:15:10','귀엽다(여성)는 뜻의 Carina가 이름의 기원으로 사료됨.','KARINA');
    // INSERT INTO "idols"("id","created_at","group_id","name","description") VALUES(3,'2025-09-20 18:16:27',1,'NINGNING','닝닝의 첨밀밀을 들으면 중국어도 듣기 좋음');
    // INSERT INTO "idols"("id","group_id","created_at","name","description") VALUES(4,1,'2025-09-20 18:17:44','GISELLE','작성자랑 동갑임. 와!');

    private final IdolService idolService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createIdol(@RequestPart("meta") GroupIdolDtos.idolCreateRequest request,
                                         @RequestPart(value = "cover", required = false) MultipartFile cover) throws IOException {


        return ResponseEntity.ok(idolService.create(request, cover));
    }

    @GetMapping("/group/{groupId}")
    public ResponseEntity<?> getIdolByGroupId(@PathVariable Integer groupId) {
        return ResponseEntity.ok(idolService.getIdolByGroupId(groupId));

    }

//    @GetMapping("")
//    public ResponseEntity<?> getIdols() {
//        return ResponseEntity.ok(idolService.getAllGroups());
//
//    }
//
//    @GetMapping("/me")
//    public ResponseEntity<?> getMyGroups(@AuthenticationPrincipal UserPrincipal principal) {
//        if (principal == null) {
//            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
//                    .body(java.util.Map.of("message", "Unauthenticated"));
//        }
//
//        Integer userId = Integer.valueOf(principal.getUserId());
//        return ResponseEntity.ok(groupService.getGroups(userId));
//
//    }
//
//    @DeleteMapping("/{groupId}")
//    public ResponseEntity<?> deleteGroup(@PathVariable Integer groupId) {
//        try{
//            groupService.delete(groupId);
//            return ResponseEntity.ok().build();
//        }catch (Exception e){
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
//        }
//    }
}
