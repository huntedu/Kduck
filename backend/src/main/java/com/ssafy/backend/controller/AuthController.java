package com.ssafy.backend.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/login")
@Tag(name="Auth Controller ", description = "로그인 API 엔드포인트")
public class AuthController {
     // 예시 정적 페이지
//    @GetMapping
//    public String loginPage() {
//        return """
//            <html><body style="font-family: sans-serif; margin: 40px;">
//              <h2>소셜 로그인</h2>
//              <p>로그인 방법을 선택하세요.</p>
//              <div style="display:flex; gap:12px;">
//                <a href="/oauth2/authorization/google" style="padding:10px 16px; background:#4285F4; color:#fff; text-decoration:none; border-radius:6px;">Google로 로그인</a>
//                <a href="/oauth2/authorization/kakao"  style="padding:10px 16px; background:#FEE500; color:#000; text-decoration:none; border-radius:6px;">Kakao로 로그인</a>
//              </div>
//            </body></html>
//            """;
//    }

    @GetMapping("/google")
    @ResponseStatus(HttpStatus.FOUND)
    @Operation(summary = "구글 로그인")
    public void google(@RequestHeader HttpHeaders headers) {
        headers.add(HttpHeaders.LOCATION, "/oauth2/authorization/google");
    }

    @GetMapping("/kakao")
    @ResponseStatus(HttpStatus.FOUND)
    @Operation(summary = "카카오 로그인")
    public void kakao(@RequestHeader HttpHeaders headers) {
        headers.add(HttpHeaders.LOCATION, "/oauth2/authorization/kakao");
    }
}