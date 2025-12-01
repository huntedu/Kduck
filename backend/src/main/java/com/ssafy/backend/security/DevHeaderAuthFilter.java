package com.ssafy.backend.security;

import com.ssafy.backend.domain.User;
import com.ssafy.backend.enums.Role;
import com.ssafy.backend.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class DevHeaderAuthFilter extends OncePerRequestFilter {

    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest req,
                                    HttpServletResponse res,
                                    FilterChain chain) throws ServletException, IOException {

        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            String email = req.getHeader("X-DEV-USER");
            if (email != null && !email.isBlank()) {
                // DB에서 실제 User 찾기
                User user = userRepository.findByEmail(email)
                        .orElseThrow();

                if (user != null) {
                    // User -> UserPrincipal 변환 (생성자에 맞춰 조정)
                    UserPrincipal principal = new UserPrincipal(
                            user.getId().toString(),
                            user.getEmail(),
                            user.getRole(),
                            Map.of() // 필요하면 user.getAttributes() 형태로 넣기
                    );

                    Authentication auth = new UsernamePasswordAuthenticationToken(
                            principal, null, principal.getAuthorities());

                    SecurityContextHolder.getContext().setAuthentication(auth);
                    req.getSession(true); // 세션 생성해서 다음 요청부터는 쿠키로 인증 유지
                } else {
                    // (선택) 없으면 생성할지, 아니면 무시할지 결정
                    // 예: userRepository.save(...) 해서 더미 사용자 생성 가능
                }
            }
        }
        chain.doFilter(req, res);
    }
}