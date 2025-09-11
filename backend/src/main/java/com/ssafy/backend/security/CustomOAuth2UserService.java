package com.ssafy.backend.security;

import com.ssafy.backend.blockchain.WalletGenerator;
import com.ssafy.backend.blockchain.WalletInfo;
import com.ssafy.backend.domain.User;
import com.ssafy.backend.enums.AuthProvider;
import com.ssafy.backend.enums.Role;
import com.ssafy.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {
    private final UserRepository userRepository;
    private final WalletGenerator walletGenerator;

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

        User user;
        if (email != null) {
            user = userRepository.findByEmailAndProvider(email, provider).orElseGet(() -> {
                // ★ 신규 생성 시 지갑 생성
                WalletInfo wallet;
                try { wallet = walletGenerator.createWallet(); }
                catch (Exception e) { throw new IllegalStateException("지갑 생성 실패", e); }

                return User.builder()
                        .name(safeName)
                        .email(email)
                        .provider(provider)
                        .role(Role.USER)
                        .walletAddress(wallet.getAddress())
                        .walletPrivateKey(wallet.getPrivateKey())
                        .build();
            });
        } else {
            // 이메일 없는 프로바이더 대비: placeholder
            WalletInfo wallet;
            try { wallet = walletGenerator.createWallet(); }
            catch (Exception e) { throw new IllegalStateException("지갑 생성 실패", e); }

            user = User.builder()
                    .name(safeName)
                    .email(provider.name().toLowerCase() + "_" + info.getId() + "@placeholder.local")
                    .provider(provider)
                    .role(Role.USER)
                    .walletAddress(wallet.getAddress())
                    .walletPrivateKey(wallet.getPrivateKey())
                    .build();
        }

        user = userRepository.save(user);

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