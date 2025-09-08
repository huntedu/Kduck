package com.ssafy.backend.security;

import java.util.Map;

public interface OAuth2UserInfo {
    String getId();
    String getEmail();     // 동의 안 하면 null 가능(Kakao)
    String getName();      // 이름/닉네임
    Map<String, Object> getAttributes();
}
