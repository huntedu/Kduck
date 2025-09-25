package com.ssafy.backend.dto;

import com.ssafy.backend.enums.AuthProvider;
import com.ssafy.backend.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.List;


public final class UserDtos {
    private UserDtos() {}

    public record UserDetailResponse(
            Integer userId,
            String name,
            String email,
            String profileImageUrl,
            Role role,       // enum name
            AuthProvider provider,   // enum name
            String walletAddress,
            Integer walletBalance,
            Timestamp createdAt,
            List<UserNft> nfts

    ) {
        public record UserNft(
            Long nftId,
            Integer cardId,
            Long listingId,
            String title,
            String artistName,
            String provider,
            Integer seiralNum,
            String nftImageUrl,
            String nftVideoUrl,
            String status
        ){}

    }

    public record UserSummaryResponse(
            Integer userId,
            String name,
            String email,
            String profileImageUrl,
            Integer walletBalance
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
            AuthProvider provider
    ) {}

    public record UpdateUserRequest(
            String name,
            @Email String email
    ) {}

    public record UserResponse(
            Integer id,
            String name,
            String email,
            String role,
            String profileImageUrl,
            String provider,
            String walletAddress
    ) {}

    public record UserRecentTransactionsSimpleResponse(
            List<Item> items
    ) {
        public record Item(
                Long transactionId,
                String cardCoverImageUrl,
                String cardName,
                String nftSerialNumber,
                String tradeRole,
                Long price,
                Timestamp settledAt
        ) {}
    }

    public record CheckinResponse(
           LocalDate date,
           boolean granted,
           String message,
           String nextEligibleAt
    ){}
}