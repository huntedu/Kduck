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

        // 이메일 없을 수 있음(Kakao). 저장 정책: 없으면 provider_id 기반 placeholder 이메일 생성
        String email = info.getEmail();
        User user = (email != null)
                ? userRepository.findByEmailAndProvider(email, provider).orElseGet(() ->
                User.builder()
                        .name(info.getName())
                        .email(email)
                        .provider(provider)
                        .role(Role.USER)
                        .build())
                : User.builder()
                .name(info.getName())
                .email(provider.name().toLowerCase() + "_" + info.getId() + "@placeholder.local")
                .provider(provider)
                .role(Role.USER)
                .build();

        user.setName(info.getName() != null ? info.getName() : user.getName());
        user = userRepository.save(user);

        var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
        var customOauth2User = new CustomOauth2User(info, raw.getAttributes(), authorities, provider);

        // 컨트롤러/핸들러에서 쓰기 좋은 Principal 반환
        return new UserPrincipal(user.getId().toString(), user.getEmail(), user.getRole(), customOauth2User.getAttributes());
    }

    private OAuth2UserInfo toUserInfo(AuthProvider provider, Map<String, Object> attributes) {
        return switch (provider) {
            case GOOGLE -> new GoogleUserDetails(attributes);
//            case KAKAO  -> new KakaoUserDetails(attributes);
            case KAKAO -> null;
        };
    }
}