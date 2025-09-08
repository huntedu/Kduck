package com.ssafy.backend.security;


import lombok.RequiredArgsConstructor;

import java.util.Map;

@RequiredArgsConstructor
public class GoogleUserDetails implements OAuth2UserInfo {
    private final Map<String, Object> attributes;

    @Override public String getId()       { return (String) attributes.get("sub"); }
    @Override public String getEmail()    { return (String) attributes.get("email"); }
    @Override public String getName()     { return (String) attributes.get("name"); }
    @Override public Map<String, Object> getAttributes() { return attributes; }
}