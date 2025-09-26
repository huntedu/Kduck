package com.ssafy.backend.security;

import com.ssafy.backend.blockchain.*;
import com.ssafy.backend.domain.SoboruWallets;
import com.ssafy.backend.domain.User;
import com.ssafy.backend.enums.AuthProvider;
import com.ssafy.backend.enums.Role;
import com.ssafy.backend.kms.KmsService;
import com.ssafy.backend.repository.SoboruWalletRepository;
import com.ssafy.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class CustomOAuth2UserService extends DefaultOAuth2UserService {
    private final UserRepository userRepository;
    private final WalletGenerator walletGenerator;
    private final PolygonTransfer polygonTransfer;
    private final SoboruWalletRepository soboruWalletRepository;
    private final KmsService kmsService;

    @Override
    @Transactional
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {

        OAuth2User raw = super.loadUser(userRequest);
        String registrationId = userRequest.getClientRegistration().getRegistrationId(); // google/kakao

        AuthProvider provider = switch (registrationId.toLowerCase()) {
            case "google" -> AuthProvider.GOOGLE;
            case "kakao"  -> AuthProvider.KAKAO;
            default -> throw new OAuth2AuthenticationException("Unsupported provider: " + registrationId);
        };

        OAuth2UserInfo info = toUserInfo(provider, raw.getAttributes());

        String safeName = (info.getName() == null || info.getName().isBlank())
                ? (provider.name().toLowerCase() + "_" + (info.getId() != null ? info.getId() : "user"))
                : info.getName();
        String email = info.getEmail();

        User user = (email != null)
                ? userRepository.findByEmailAndProvider(email, provider).orElse(null)
                : null;

        if (user == null) {
            WalletInfo wallet;
            try {
                wallet = walletGenerator.createWallet();
            } catch (Exception e) {
                throw new IllegalStateException("지갑 생성 실패", e);
            }

            user = User.builder()
                    .name(safeName)
                    .email(email != null ? email : provider.name().toLowerCase() + "_" + info.getId() + "@placeholder.local")
                    .provider(provider)
                    .role(Role.USER)
                    .walletAddress(wallet.getAddress())
                    .walletPrivateKey(kmsService.encrypt(wallet.getPrivateKey()))
                    .build();
        } else {
            if (user.getWalletAddress() == null || user.getWalletPrivateKey() == null) {
                WalletInfo wallet;
                try {
                    wallet = walletGenerator.createWallet();
                } catch (Exception e) {
                    throw new IllegalStateException("지갑 생성 실패", e);
                }
                user = user.toBuilder()
                        .walletAddress(wallet.getAddress())
                        .walletPrivateKey(kmsService.encrypt(wallet.getPrivateKey())) // ★ 암호화
                        .build();
            }
        }

        user = userRepository.save(user);

        if (!soboruWalletRepository.existsByUserId(user.getId())) {
            SoboruWallets soboruWallet = SoboruWallets.builder()
                    .userId(user.getId())
                    .balance(BigDecimal.valueOf(100000))
                    .build();
            try {
                soboruWalletRepository.save(soboruWallet);
            } catch (DataIntegrityViolationException dup) {
                log.warn("Wallet already created concurrently for userId={}", user.getId(), dup);
            }
        }

        try {
            polygonTransfer.basicFunds(user.getWalletAddress());
        } catch (Exception e) {
            log.error("Failed to transfer basic funds to new wallet: {}", user.getWalletAddress(), e);
            throw new IllegalStateException("기초 자본 송금 실패", e);
        }

        var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
        var customOauth2User = new CustomOauth2User(info, raw.getAttributes(), authorities, provider);
        return new UserPrincipal(user.getId().toString(), user.getEmail(), user.getRole(), customOauth2User.getAttributes());
    }


    private OAuth2UserInfo toUserInfo(AuthProvider provider, Map<String, Object> attributes) {
        return switch (provider) {
            case GOOGLE -> new GoogleUserDetails(attributes);
            case KAKAO  -> new KakaoUserDetails(attributes);
            default -> null;
        };
    }
}