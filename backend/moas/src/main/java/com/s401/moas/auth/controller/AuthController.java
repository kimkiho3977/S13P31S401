package com.s401.moas.auth.controller;

import com.s401.moas.auth.service.Web3AuthService;
import com.s401.moas.auth.service.dto.Web3AuthMemberDto;
import com.s401.moas.auth.controller.request.LoginRequest;
import com.s401.moas.auth.controller.response.LoginResponse;
import com.s401.moas.member.service.MemberService;
import com.s401.moas.member.service.dto.MemberUpsertResultDto;
import com.s401.moas.global.security.JWTUtil;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final Web3AuthService web3AuthService;
    private final JWTUtil jwtUtil;
    private final MemberService memberService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request, HttpServletResponse response) {
        // 1) idToken 파싱→ 우리 서비스에 필요한 최소 정보만 DTO로 획득
        Web3AuthMemberDto info = web3AuthService.parseIdToken(request.idToken());

        // 2) 회원 upsert (Provider + provider_id로 unique 검사)
        MemberUpsertResultDto result = memberService.upsertWeb3AuthMember(info);
        Integer userId = result.getMemberId();
        boolean isNewUser = result.isNewUser();

        // 3) 임시 토큰 발급 (나중에 구현 예정)
        // TODO: 토큰 발급 로직 구현
        String accessToken = "eyJhbGciOiJIUzI1NiIs..."; // 임시 더미 토큰
        String refreshToken = "eyJhbGciOiJIUzI1NiIs..."; // 임시 더미 토큰

        // 4) Refresh Token을 HttpOnly 쿠키로 저장
        addRefreshTokenCookie(response, refreshToken);

        // 5) 응답 바디
        LoginResponse loginResponse = LoginResponse.builder()
                .userId(userId)
                .accessToken(accessToken)
                .isNewUser(isNewUser)
                .build();
        return ResponseEntity.ok(loginResponse);
    }

    private void addRefreshTokenCookie(HttpServletResponse response, String refreshToken) {
        // Set-Cookie: rt=<JWT>; Path=/api/auth/refresh; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000
        response.addHeader("Set-Cookie",
                "rt=%s; Path=/api/auth/refresh; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000".formatted(refreshToken)
        );
    }
}