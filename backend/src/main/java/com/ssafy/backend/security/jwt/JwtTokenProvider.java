package com.ssafy.backend.security.jwt;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

@Component
public class JwtTokenProvider {

    @Value("${jwt.secret}")  // Base64 문자열 권장
    private String secretKey;

    private Key key;
    private final long validityInMilliseconds = 30 * 60 * 1000L; // 30분

    @PostConstruct
    public void init() {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey); // Base64 디코딩
        this.key = Keys.hmacShaKeyFor(keyBytes);
    }

    /** sub에 userId(Integer)를 문자열로 설정, email/role/provider는 디버깅용 claim */
    public String createToken(Integer userId, String email, String role, String provider) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + validityInMilliseconds);

        return Jwts.builder()
                .setSubject(String.valueOf(userId))
                .claim("email", email)
                .claim("role", role)
                .claim("provider", provider)
                .setIssuedAt(now)
                .setExpiration(expiry)
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public String getUserId(String token) {
        return parse(token).getBody().getSubject();
    }
    public String getEmail(String token) {
        Object v = parse(token).getBody().get("email");
        return v != null ? String.valueOf(v) : null;
    }
    public String getRole(String token) {
        Object v = parse(token).getBody().get("role");
        return v != null ? String.valueOf(v) : null;
    }
    public String getProvider(String token) {
        Object v = parse(token).getBody().get("provider");
        return v != null ? String.valueOf(v) : null;
    }

    public boolean validateToken(String token) {
        try { parse(token); return true; }
        catch (JwtException | IllegalArgumentException e) { return false; }
    }

    private Jws<Claims> parse(String token) {
        return Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token);
    }
}
