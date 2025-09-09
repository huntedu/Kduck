package com.ssafy.backend.controller;

import com.ssafy.backend.dto.UserDtos;
import com.ssafy.backend.security.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
@Tag(name="User Controller ", description = "User CRUD API 엔드포인트")
public class UserController {
    private final UserService userService;

    @PostMapping
    @Operation(summary = "유저 생성")
    public ResponseEntity<UserDtos.UserResponse> create(@RequestBody UserDtos.CreateUserRequest request) {
        UserDtos.UserResponse created = userService.create(request);
        return ResponseEntity.ok().body(created);
    }

    @PatchMapping("/{userId}")
    @Operation(summary = "유저 정보 수정")
    public ResponseEntity<UserDtos.UserResponse> update(@PathVariable Integer userId, @RequestBody UserDtos.UpdateUserRequest request) {
        UserDtos.UserResponse updated = userService.update(userId, request);
        return ResponseEntity.ok().body(updated);
    }

    @DeleteMapping("/{userId}")
    @Operation(summary = "유저 삭제")
    public ResponseEntity<?> delete(@PathVariable Integer userId) {
        userService.delete(userId);
        return ResponseEntity.ok().build();
    }
}
