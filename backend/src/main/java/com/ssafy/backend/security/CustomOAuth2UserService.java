package com.ssafy.backend.security;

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

        // ✅ 이름/이메일 기본값 보강 (name은 절대 null 되지 않게)
        String safeName = (info.getName() == null || info.getName().isBlank())
                ? (provider.name().toLowerCase() + "_" + (info.getId() != null ? info.getId() : "user"))
                : info.getName();

        String email = info.getEmail(); // null일 수 있음
        User user = (email != null)
                ? userRepository.findByEmailAndProvider(email, provider).orElseGet(() ->
                User.builder()
                        .name(safeName)           // ✅ NOT NULL 보장
                        .email(email)
                        .provider(provider)
                        .role(Role.USER)
                        .build())
                : User.builder()
                .name(safeName)               // ✅ NOT NULL 보장
                .email(provider.name().toLowerCase() + "_" + info.getId() + "@placeholder.local")
                .provider(provider)
                .role(Role.USER)
                .build();

        // 최신화(널/공백은 덮어쓰지 않음)
        if (info.getName() != null && !info.getName().isBlank()) {
            user.setName(info.getName());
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