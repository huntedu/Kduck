package com.ssafy.backend.security;

import com.ssafy.backend.enums.Role;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.io.Serializable;
import java.util.Collection;
import java.util.List;
import java.util.Map;

@Getter
public class UserPrincipal implements OAuth2User, Serializable, UserDetails {
    private final String userId;                 // User.id (UUID 문자열)
    private final String email;                  // 저장된 이메일(placeholder일 수 있음)
    private final Role role;
    private final Map<String, Object> attributes;

    public UserPrincipal(String userId, String email, Role role, Map<String, Object> attributes) {
        this.userId = userId;
        this.email = email;
        this.role = role;
        this.attributes = attributes;
    }

    @Override public Map<String, Object> getAttributes() { return attributes; }

    @Override public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override public String getName() { return userId; }

    @Override
    public String getPassword() {
        return null;
    }

    @Override
    public String getUsername() {
        return email;
    }
}