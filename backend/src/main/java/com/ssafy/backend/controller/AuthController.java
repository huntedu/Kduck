package com.ssafy.backend.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/login")
public class AuthController {


    // 간단한 선택 UI (서버에서 바로 HTML 반환 — SPA면 프론트 라우팅으로 대체 가능)
    @GetMapping
    public String loginPage() {
        return """
            <html><body style="font-family: sans-serif; margin: 40px;">
              <h2>소셜 로그인</h2>
              <p>로그인 방법을 선택하세요.</p>
              <div style="display:flex; gap:12px;">
                <a href="/oauth2/authorization/google" style="padding:10px 16px; background:#4285F4; color:#fff; text-decoration:none; border-radius:6px;">Google로 로그인</a>
                <a href="/oauth2/authorization/kakao"  style="padding:10px 16px; background:#FEE500; color:#000; text-decoration:none; border-radius:6px;">Kakao로 로그인</a>
              </div>
            </body></html>
            """;
    }

    // 필요 시 REST 라우팅용 302 엔드포인트(프론트에서 클릭 없이 API로 이동시킬 때)
    @GetMapping("/google")
    @ResponseStatus(HttpStatus.FOUND)
    public void google(@RequestHeader HttpHeaders headers) {
        headers.add(HttpHeaders.LOCATION, "/oauth2/authorization/google");
    }

    @GetMapping("/kakao")
    @ResponseStatus(HttpStatus.FOUND)
    public void kakao(@RequestHeader HttpHeaders headers) {
        headers.add(HttpHeaders.LOCATION, "/oauth2/authorization/kakao");
    }
}