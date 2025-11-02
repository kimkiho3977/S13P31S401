package com.s401.moas.global.security;

import com.s401.moas.auth.service.RefreshTokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.AllArgsConstructor;
import lombok.NonNull;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@AllArgsConstructor
@Slf4j
public class JWTFilter extends OncePerRequestFilter {
    private final JWTUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        String requestURI = request.getRequestURI();
        String method = request.getMethod();

        // 요청 시작 로그
        log.info("🔐 JWT Filter - 요청 시작: {} {}", method, requestURI);

        // 화이트리스트 경로 체크 (JWT 토큰 검증 불필요)
        if (SecurityWhitelist.isWhitelisted(method, requestURI)) {
            log.debug("🔓 화이트리스트 경로 - JWT 검증 생략: {} {}", method, requestURI);
            filterChain.doFilter(request, response);
            return;
        }

        // Authorization 헤더 가져오기
        String authorization = request.getHeader("Authorization");

        // Authorization 헤더 검증
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            // 화이트리스트가 아닌 경로는 인증 필요
            log.warn("⚠️ 인증 필요 경로 접근 - Authorization 헤더 없음: {} {}", method, requestURI);
            filterChain.doFilter(request, response);
            return;
        }

        // 토큰
        String token = authorization.split(" ")[1];
        log.debug("🔑 JWT 토큰 검증 시작: {} {}", method, requestURI);

        Integer memberId;
        String role;

        try {
            // 토큰 소멸 시간 검증
            if (jwtUtil.isExpired(token)) {
                log.warn("⏰ 토큰 만료: {} {} | 토큰: {}", method, requestURI,
                        token.substring(0, Math.min(20, token.length())) + "...");
                log.debug("🔄 JWT Filter - 토큰 만료로 다음 필터로 요청 전달: {} {}", method, requestURI);
                filterChain.doFilter(request, response);
                log.debug("🏁 JWT Filter - 토큰 만료 후 다음 필터 처리 완료: {} {}", method, requestURI);
                return;
            }

            memberId = jwtUtil.getMemberId(token);
            role = jwtUtil.getRole(token);
            
            // memberId나 role이 null이면 토큰이 유효하지 않음
            if (memberId == null || role == null) {
                log.warn("❌ 토큰에서 memberId 또는 role을 추출할 수 없음: {} {} | memberId: {}, role: {}", 
                        method, requestURI, memberId, role);
                log.debug("🔄 JWT Filter - 토큰 클레임 누락으로 다음 필터로 요청 전달: {} {}", method, requestURI);
                filterChain.doFilter(request, response);
                log.debug("🏁 JWT Filter - 토큰 클레임 누락 후 다음 필터 처리 완료: {} {}", method, requestURI);
                return;
            }

            // Family Version 검증 (즉시 무효화 지원)
            String familyId = jwtUtil.getFamilyId(token);
            Integer tokenFver = jwtUtil.getFamilyVersion(token);
            
            if (familyId != null && tokenFver != null) {
                // Redis에서 현재 Family Version 조회
                int currentVersion = refreshTokenService.getFamilyVersion(familyId);
                
                if (tokenFver != currentVersion) {
                    log.warn("❌ 토큰 버전 불일치 (재사용 감지 등으로 무효화됨): {} {} | memberId: {}, fid: {}, 토큰버전: {}, 현재버전: {}", 
                            method, requestURI, memberId, familyId, tokenFver, currentVersion);
                    log.debug("🔄 JWT Filter - 버전 불일치로 다음 필터로 요청 전달: {} {}", method, requestURI);
                    filterChain.doFilter(request, response);
                    log.debug("🏁 JWT Filter - 버전 불일치 후 다음 필터 처리 완료: {} {}", method, requestURI);
                    return;
                }
                
                log.debug("✅ Family Version 검증 통과: {} {} | fid: {}, fver: {}", method, requestURI, familyId, tokenFver);
            }

            log.debug("✅ 토큰 검증 성공: {} {} | (memberId: {})", method, requestURI, memberId);

        } catch (Exception e) {
            log.warn("❌ 토큰 검증 실패: {} {} | 에러: {}", method, requestURI, e.getMessage());
            log.debug("🔄 JWT Filter - 토큰 검증 실패로 다음 필터로 요청 전달: {} {}", method, requestURI);
            filterChain.doFilter(request, response);
            log.debug("🏁 JWT Filter - 토큰 검증 실패 후 다음 필터 처리 완료: {} {}", method, requestURI);
            return;
        }

        // SecurityContext에 인증 주입
        UsernamePasswordAuthenticationToken auth;
        auth = new UsernamePasswordAuthenticationToken(
                memberId,                              // principal(간단히 memberId)
                null,                                  // credentials
                List.of(new SimpleGrantedAuthority(role))
        );
        auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

        // 세션에 사용자 등록
        SecurityContextHolder.getContext().setAuthentication(auth);

        log.info("🎉 인증 완료: {} {} | (memberId: {})", method, requestURI, memberId);

        log.debug("🔄 JWT Filter - 인증 완료 후 다음 필터로 요청 전달: {} {}", method, requestURI);
        filterChain.doFilter(request, response);

        // 응답 완료 로그
        log.debug("🏁 JWT Filter - 요청 완료: {} {} | 상태: {}", method, requestURI, response.getStatus());
    }

}
