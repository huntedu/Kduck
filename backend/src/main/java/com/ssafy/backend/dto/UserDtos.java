package com.ssafy.backend.dto;

import com.ssafy.backend.enums.AuthProvider;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.sql.Time;
import java.sql.Timestamp;
import java.util.List;


public final class UserDtos {
    private UserDtos() {}

    public record UserDetailResponse(
            Integer userId,
            String name,
            String email,
            String profileImageUrl,
            String role,      // enum name
            String provider,  // enum name
            Timestamp joinedAt  // BaseTimeEntity.createdAt 가정
    ) {}

    public record UserSummaryResponse(
            Integer userId,
            String name,
            String email,
            String profileImageUrl
            // wallet 등은 이후 추가
    ) {}

    public record ProvidersResponse(List<ProviderItem> providers) {
        public record ProviderItem(
                Integer providerId,
                String name,
                String profileImageUrl,
                Timestamp createdAt
        ) {}
    }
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