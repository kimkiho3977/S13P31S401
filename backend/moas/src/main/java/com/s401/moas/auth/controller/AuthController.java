package com.s401.moas.auth.controller;

import com.s401.moas.auth.service.Web3AuthService;
import com.s401.moas.auth.service.RefreshTokenService;
import com.s401.moas.auth.service.dto.Web3AuthMemberDto;
import com.s401.moas.auth.controller.request.LoginRequest;
import com.s401.moas.auth.controller.response.LoginResponse;
import com.s401.moas.global.exception.ResourceNotFoundException;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.repository.MemberRepository;
import com.s401.moas.member.service.MemberService;
import com.s401.moas.member.service.dto.MemberUpsertResultDto;
import com.s401.moas.global.security.JWTUtil;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final Web3AuthService web3AuthService;
    private final JWTUtil jwtUtil;
    private final MemberService memberService;
    private final MemberRepository memberRepository;
    private final RefreshTokenService refreshTokenService;

    @Value("${spring.jwt.refresh.expires-ms}")
    private long refreshTtlMs;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request, HttpServletResponse response) {
        // 1) idToken 파싱→ 우리 서비스에 필요한 최소 정보만 DTO로 획득
        Web3AuthMemberDto info = web3AuthService.parseIdToken(request.idToken());

        // 2) 회원 upsert (Provider + provider_id로 unique 검사)
        MemberUpsertResultDto result = memberService.upsertWeb3AuthMember(info);
        Integer memberId = result.getMemberId();
        boolean isNewUser = result.isNewUser();

        // 3) Member 정보 조회하여 role 추출
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("회원", memberId));
        String role = member.getRole().name();
        Long memberIdLong = Long.valueOf(memberId);

        // 4) JWT ID (JTI) 생성 (Refresh Token 회전/재사용 탐지용)
        String jti = UUID.randomUUID().toString();

        // 5) Access Token 생성
        String accessToken = jwtUtil.createAccessToken(memberIdLong, role);

        // 6) Refresh Token 생성
        String refreshToken = jwtUtil.createRefreshToken(memberIdLong, jti);

        // 7) Refresh Token을 Redis에 저장 (회전/재사용 탐지용)
        refreshTokenService.saveRefreshToken(jti, memberIdLong);

        // 8) Refresh Token을 HttpOnly 쿠키로 저장
        addRefreshTokenCookie(response, refreshToken);

        // 9) 응답 바디
        LoginResponse loginResponse = LoginResponse.builder()
                .memberId(memberId)
                .accessToken(accessToken)
                .isNewUser(isNewUser)
                .build();
        return ResponseEntity.ok(loginResponse);
    }

    private void addRefreshTokenCookie(HttpServletResponse response, String refreshToken) {
        // Set-Cookie: rt=<JWT>; Path=/api/auth/refresh; HttpOnly; Secure; SameSite=Lax; Max-Age={refreshTtlSeconds}
        long maxAgeSeconds = refreshTtlMs / 1000;
        response.addHeader("Set-Cookie",
                "rt=%s; Path=/api/auth/refresh; HttpOnly; Secure; SameSite=Lax; Max-Age=%d".formatted(refreshToken, maxAgeSeconds)
        );
    }
}