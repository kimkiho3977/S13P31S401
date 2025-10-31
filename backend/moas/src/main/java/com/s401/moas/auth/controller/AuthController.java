package com.s401.moas.auth.controller;

import com.s401.moas.auth.service.Web3AuthService;
import com.s401.moas.auth.service.dto.Web3AuthMemberInfo;
import com.s401.moas.auth.controller.request.LoginRequest;
import com.s401.moas.global.security.JWTUtil;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final Web3AuthService web3AuthService;
    private final JWTUtil jwtUtil;
    // private final MemberService memberService; // 실제 연동 시 주입

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req, HttpServletResponse resp) {
        // 1) idToken 파싱→ 우리 서비스에 필요한 최소 정보만 DTO로 획득
        Web3AuthMemberInfo info = web3AuthService.parseIdToken(req.idToken());
        String memberExternalId = info.memberExternalId();
        String provider = info.provider();
        String wallet = info.walletAddress();

        // 3) 회원 upsert (샘플; 실제로는 서비스로 위임)
        Long memberId = upsertStub(memberExternalId, null, provider, wallet);

        // 4) 우리 서비스용 JWT 발급
        String role = "ROLE_USER"; // 실제 Role 매핑하세요
        String jti = UUID.randomUUID().toString();
        String access = jwtUtil.createAccessToken(memberId, role);
        String refresh = jwtUtil.createRefreshToken(memberId, jti);

        // 5) HttpOnly 쿠키로 송신 (프론트가 쿠키로 자동 전송하게)
        addHttpOnlyCookie(resp, "access_token", access, Duration.ofMinutes(15));     // expires-ms와 맞추세요
        addHttpOnlyCookie(resp, "refresh_token", refresh, Duration.ofDays(14));

        // 6) 응답 바디(테스트용으로 최소 정보 리턴)
        return ResponseEntity.ok(Map.of(
                "memberId", memberId,
                "memberExternalId", memberExternalId,
                "provider", provider,
                "wallet", wallet
        ));
    }

    private void addHttpOnlyCookie(HttpServletResponse resp, String name, String value, Duration maxAge) {
        Cookie c = new Cookie(name, value);
        c.setHttpOnly(true);
        c.setSecure(true);           // HTTPS 환경 권장
        c.setPath("/");
        c.setMaxAge((int) maxAge.toSeconds());
        // SameSite=None; Spring Cookie API엔 직접 옵션이 없어 헤더로 추가하는 방법도 있음
        resp.addHeader("Set-Cookie",
                "%s=%s; Path=/; Max-Age=%d; HttpOnly; Secure; SameSite=None".formatted(
                        name, value, (int) maxAge.toSeconds()
                )
        );
    }

    // 실제로는 Repository/Service로 이동
    private Long upsertStub(String sub, String email, String provider, String wallet) {
        log.info("Upsert member: sub={}, email={}, provider={}, wallet={}", sub, email, provider, wallet);
        // ex) memberService.upsertWeb3Auth(sub, email, provider, wallet)
        return 1001L; // stub id
    }
}