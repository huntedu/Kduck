package com.ssafy.backend.config;

import io.swagger.v3.oas.annotations.enums.SecuritySchemeIn;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@SecurityScheme(
        name = "bearerAuth", // 헤더명
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",      // Bearer 방식
        bearerFormat = "JWT",   // JWT라고 명시(생략해도 무관)
        in = SecuritySchemeIn.HEADER
)

@Configuration
public class SwaggerConfig {

    String backendBaseUrl = "https://www.kduck.store/api";

    @Bean
    public OpenAPI openAPI() {
        Server server = new Server().url(backendBaseUrl).description("운영 서버");

        return new OpenAPI()
                .addServersItem(server)
                .components(new Components())
                .info(new Info()
                        .title("API Test")
                        .description("API 문서 예시입니다.")
                        .version("1.0.0")
                );
    }


}
