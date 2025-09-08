package com.ssafy.backend.security;

import com.ssafy.backend.enums.AuthProvider;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.Collection;
import java.util.Map;

@Getter
public class CustomOauth2User implements OAuth2User {
    private final OAuth2UserInfo userInfo;
    private final Map<String, Object> attributes;
    private final Collection<? extends GrantedAuthority> authorities;
    private final AuthProvider provider;

    public CustomOauth2User(OAuth2UserInfo userInfo,
                            Map<String, Object> attributes,
                            Collection<? extends GrantedAuthority> authorities,
                            AuthProvider provider) {
        this.userInfo = userInfo;
        this.attributes = attributes;
        this.authorities = authorities;
        this.provider = provider;
    }

    @Override public Map<String, Object> getAttributes() { return attributes; }
    @Override public Collection<? extends GrantedAuthority> getAuthorities() { return authorities; }
    @Override public String getName() { return userInfo.getId(); }
}