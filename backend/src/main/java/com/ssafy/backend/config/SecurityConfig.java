package com.ssafy.backend.config;

import com.ssafy.backend.security.CustomOAuth2UserService;
import com.ssafy.backend.security.DevHeaderAuthFilter;
import com.ssafy.backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {
    private final CustomOAuth2UserService customOAuth2UserService;
    private final DevHeaderAuthFilter devHeaderAuthFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors()
                .and()
                .formLogin(AbstractHttpConfigurer::disable)

                .authorizeHttpRequests(auth -> auth
//                        .requestMatchers("/login", "/login/**", "/oauth2/**").permitAll()
                        .anyRequest().permitAll()
                )

                .oauth2Login(oauth -> oauth
                        .loginPage("/login")

                        .userInfoEndpoint(userInfo -> userInfo.userService(customOAuth2UserService))

                        .successHandler((request, response, authentication) -> {
//                            var principal = (UserPrincipal) authentication.getPrincipal();
//                            String uid = principal.getUserId();
//
//                            request.getSession(true);

                            response.sendRedirect("/");
                        })

                        .failureHandler((request, response, ex) -> {
                            ex.printStackTrace();
                            response.sendRedirect("/?login=error");
                        })
                )


                .logout(Customizer.withDefaults());
        if (devHeaderAuthFilter != null) {
            http.addFilterBefore(devHeaderAuthFilter,
                    org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter.class);
        }
        return http.build();
    }
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(
                "https://www.kduck.store",
                "https://kduck.store",
                "http://localhost:3000"
        ));
        config.setAllowedOriginPatterns(List.of("*")); // 모든 origin 허용
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true); // 인증정보(쿠키 등) 포함 허용 – 필요시

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);

        return source;
    }

}
