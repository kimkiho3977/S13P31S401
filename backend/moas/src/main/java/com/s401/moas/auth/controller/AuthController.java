package com.s401.moas.auth.controller;

import com.s401.moas.auth.service.Web3AuthService;
import com.s401.moas.auth.service.RefreshTokenService;
import com.s401.moas.auth.service.dto.Web3AuthMemberDto;
import com.s401.moas.auth.controller.request.LoginRequest;
import com.s401.moas.auth.controller.response.LoginResponse;
import com.s401.moas.auth.controller.response.RefreshResponse;
import com.s401.moas.global.exception.ResourceNotFoundException;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.repository.MemberRepository;
import com.s401.moas.member.service.MemberService;
import com.s401.moas.member.service.dto.MemberUpsertResultDto;
import com.s401.moas.global.security.JWTUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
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

        // 4) Family ID 및 Session ID 생성
        String familyId = UUID.randomUUID().toString();
        String sessionId = UUID.randomUUID().toString();

        // 5) Family Version 가져오기 (없으면 기본값 1)
        int familyVersion = refreshTokenService.getFamilyVersion(familyId);

        // 6) JWT ID (JTI) 생성 (Refresh Token 회전/재사용 탐지용)
        String jti = UUID.randomUUID().toString();

        // 7) Access Token 생성 (familyId, sessionId, familyVersion 포함)
        String accessToken = jwtUtil.createAccessToken(memberIdLong, role, familyId, sessionId, familyVersion);

        // 8) Refresh Token 생성 (familyId, sessionId 포함)
        String refreshToken = jwtUtil.createRefreshToken(memberIdLong, familyId, sessionId, jti);

        // 9) Refresh Token을 Redis에 저장 (회전/재사용 탐지용)
        refreshTokenService.saveRefreshToken(jti, memberIdLong);

        // 10) Refresh Token을 HttpOnly 쿠키로 저장
        addRefreshTokenCookie(response, refreshToken);

        // 11) 응답 바디
        LoginResponse loginResponse = LoginResponse.builder()
                .memberId(memberId)
                .accessToken(accessToken)
                .isNewUser(isNewUser)
                .build();
        return ResponseEntity.ok(loginResponse);
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@CookieValue(value = "rt", required = false) String refreshToken, 
                                      HttpServletRequest httpRequest, 
                                      HttpServletResponse httpResponse) {
        try {
            // 쿠키에서 refreshToken 읽기
            if (refreshToken == null || refreshToken.isBlank()) {
                log.warn("Refresh Token 쿠키 없음");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Refresh token cookie not found");
            }
            
            // 1) RT 서명/만료 검증 및 클레임 추출
            if (jwtUtil.isExpired(refreshToken)) {
                log.warn("Refresh Token 만료");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Refresh token expired");
            }

            Long memberId = jwtUtil.getMemberId(refreshToken);
            String familyId = jwtUtil.getFamilyId(refreshToken);
            String sessionId = jwtUtil.getSessionId(refreshToken);
            String jti = jwtUtil.getJti(refreshToken);

            if (familyId == null || sessionId == null || jti == null) {
                log.warn("Refresh Token에 필수 클레임 없음: memberId={}", memberId);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid refresh token");
            }

            // RT 만료까지 남은 시간 계산
            Date expiration = jwtUtil.parseClaims(refreshToken).getExpiration();
            long remainingSeconds = Math.max(0, (expiration.getTime() - System.currentTimeMillis()) / 1000);
            long ttlSeconds = remainingSeconds + 120; // 여유 시간 추가

            // 2) Ban 가드
            if (refreshTokenService.isFamilyBanned(familyId)) {
                log.warn("Family 차단됨: fid={}, memberId={}", familyId, memberId);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Session blocked");
            }

            // 3) 원타임 체크 (재사용 감지)
            boolean firstUse = refreshTokenService.markUsedIfFirst(jti, ttlSeconds);
            if (!firstUse) {
                // 재사용 감지 → 즉시 전체 무효화
                refreshTokenService.incrementFamilyVersion(familyId);  // AT 즉시 전부 무효화
                refreshTokenService.banFamily(familyId);  // RT 갱신도 차단
                
                log.error("🚨 Refresh Token 재사용 감지: memberId={}, fid={}, sid={}, jti={}", 
                        memberId, familyId, sessionId, jti);
                // TODO: 감사로그 남기기 (auditService.recordReuse(...))
                
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Refresh token reuse detected");
            }

            // 4) 정상 처리 → 회전 발급
            // Member 정보 조회하여 role 추출
            Member member = memberRepository.findById(memberId.intValue())
                    .orElseThrow(() -> new ResourceNotFoundException("회원", memberId.intValue()));
            String role = member.getRole().name();

            // 현재 Family Version 가져오기
            int familyVersion = refreshTokenService.getFamilyVersion(familyId);

            // 새 토큰 발급
            String newJti = UUID.randomUUID().toString();
            String newRefreshToken = jwtUtil.createRefreshToken(memberId, familyId, sessionId, newJti);
            String newAccessToken = jwtUtil.createAccessToken(memberId, role, familyId, sessionId, familyVersion);

            // 새 Refresh Token을 Redis에 저장
            refreshTokenService.saveRefreshToken(newJti, memberId);

            // Refresh Token을 HttpOnly 쿠키로 저장
            addRefreshTokenCookie(httpResponse, newRefreshToken);

            log.info("✅ Refresh Token 재발급 완료: memberId={}, fid={}, sid={}", memberId, familyId, sessionId);

            return ResponseEntity.ok(RefreshResponse.builder()
                    .accessToken(newAccessToken)
                    .build());

        } catch (Exception e) {
            log.error("Refresh Token 재발급 실패: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid refresh token");
        }
    }

    private void addRefreshTokenCookie(HttpServletResponse response, String refreshToken) {
        // Set-Cookie: rt=<JWT>; Path=/api/auth/refresh; HttpOnly; Secure; SameSite=Lax; Max-Age={refreshTtlSeconds}
        long maxAgeSeconds = refreshTtlMs / 1000;
        response.addHeader("Set-Cookie",
                "rt=%s; Path=/api/auth/refresh; HttpOnly; Secure; SameSite=Lax; Max-Age=%d".formatted(refreshToken, maxAgeSeconds)
        );
    }
}