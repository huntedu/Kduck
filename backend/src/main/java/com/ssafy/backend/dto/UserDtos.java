package com.ssafy.backend.dto;

import com.ssafy.backend.enums.AuthProvider;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;


public final class UserDtos {
    private UserDtos() {}
    public record CreateUserRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotNull AuthProvider provider,
            String profileImageUrl
    ) {}

    public record UpdateUserRequest(
            String name,
            @Email String email,
            AuthProvider provider,
            String profileImageUrl
    ) {}

    public record UserResponse(
            Integer id,
            String name,
            String email,
            String role,             // 문자열로 반환
            String profileImageUrl,
            String provider          // 문자열로 반환
    ) {}
}