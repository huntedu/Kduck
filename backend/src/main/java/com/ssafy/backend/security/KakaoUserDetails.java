package com.ssafy.backend.security;

import java.util.Map;

@SuppressWarnings("unchecked")
public class KakaoUserDetails implements OAuth2UserInfo {
    private final Map<String, Object> attributes;

    public KakaoUserDetails(Map<String, Object> attributes) {
        this.attributes = attributes;
    }

    private Map<String, Object> account() {
        return (Map<String, Object>) attributes.getOrDefault("kakao_account", Map.of());
    }
    private Map<String, Object> profile() {
        return (Map<String, Object>) account().getOrDefault("profile", Map.of());
    }

    @Override
    public String getId() {
        Object id = attributes.get("id");
        return id != null ? String.valueOf(id) : null;
    }

    @Override
    public String getEmail() {
        return (String) account().get("email"); // 동의 안 했으면 null
    }

    @Override
    public String getName() {
        String nickname = (String) profile().get("nickname");
        if (nickname != null && !nickname.isBlank()) return nickname;
        String id = getId();
        return (id != null) ? ("kakao_" + id) : "kakao_user";
    }

    @Override
    public Map<String, Object> getAttributes() {
        return attributes;
    }
}