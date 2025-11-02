package com.s401.moas.auth.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

/**
 * Refresh Token을 Redis에 저장/조회/삭제하는 서비스
 * Refresh Token 회전 및 재사용 탐지에 사용
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private final StringRedisTemplate stringRedisTemplate;

    @Value("${spring.jwt.refresh.expires-ms}")
    private long refreshTtlMs;

    private static final String REFRESH_TOKEN_PREFIX = "refresh_token:";
    private static final String MEMBER_TOKEN_PREFIX = "member_token:";

    /**
     * Refresh Token을 Redis에 저장
     * Key: "refresh_token:{jti}" → Value: "{memberId}"
     * Key: "member_token:{memberId}" → Value: "{jti}" (최신 토큰 추적용)
     *
     * @param jti       JWT ID (Refresh Token의 고유 식별자)
     * @param memberId  회원 ID
     */
    public void saveRefreshToken(String jti, Long memberId) {
        String refreshTokenKey = REFRESH_TOKEN_PREFIX + jti;
        String memberTokenKey = MEMBER_TOKEN_PREFIX + memberId;

        // 기존 Refresh Token이 있다면 삭제 (토큰 회전 시 이전 토큰 무효화)
        String existingJti = stringRedisTemplate.opsForValue().get(memberTokenKey);
        if (existingJti != null) {
            String oldRefreshTokenKey = REFRESH_TOKEN_PREFIX + existingJti;
            stringRedisTemplate.delete(oldRefreshTokenKey);
            log.info("기존 Refresh Token 삭제: jti={}, memberId={}", existingJti, memberId);
        }

        // 새로운 Refresh Token 저장
        long ttlSeconds = refreshTtlMs / 1000;
        stringRedisTemplate.opsForValue().set(refreshTokenKey, memberId.toString(), ttlSeconds, TimeUnit.SECONDS);
        stringRedisTemplate.opsForValue().set(memberTokenKey, jti, ttlSeconds, TimeUnit.SECONDS);

        log.info("Refresh Token 저장 완료: jti={}, memberId={}, ttl={}초", jti, memberId, ttlSeconds);
    }

    /**
     * Refresh Token이 유효한지 확인 (재사용 탐지)
     *
     * @param jti      JWT ID
     * @param memberId 회원 ID
     * @return 유효하면 true, 없거나 불일치하면 false
     */
    public boolean isValidRefreshToken(String jti, Long memberId) {
        String refreshTokenKey = REFRESH_TOKEN_PREFIX + jti;
        String storedMemberId = stringRedisTemplate.opsForValue().get(refreshTokenKey);

        if (storedMemberId == null) {
            log.warn("Refresh Token이 Redis에 없음 (재사용 의심): jti={}", jti);
            return false;
        }

        if (!storedMemberId.equals(memberId.toString())) {
            log.warn("Refresh Token의 memberId 불일치 (재사용 의심): jti={}, 기대={}, 실제={}", 
                    jti, memberId, storedMemberId);
            return false;
        }

        return true;
    }

    /**
     * Refresh Token 삭제 (로그아웃 시 사용)
     *
     * @param jti JWT ID
     */
    public void deleteRefreshToken(String jti) {
        String refreshTokenKey = REFRESH_TOKEN_PREFIX + jti;
        String memberIdStr = stringRedisTemplate.opsForValue().get(refreshTokenKey);

        if (memberIdStr != null) {
            String memberTokenKey = MEMBER_TOKEN_PREFIX + memberIdStr;
            stringRedisTemplate.delete(refreshTokenKey);
            stringRedisTemplate.delete(memberTokenKey);
            log.info("Refresh Token 삭제 완료: jti={}, memberId={}", jti, memberIdStr);
        } else {
            log.warn("삭제할 Refresh Token이 Redis에 없음: jti={}", jti);
        }
    }

    /**
     * 회원의 모든 Refresh Token 삭제 (강제 로그아웃 시 사용)
     *
     * @param memberId 회원 ID
     */
    public void deleteAllRefreshTokensByMemberId(Long memberId) {
        String memberTokenKey = MEMBER_TOKEN_PREFIX + memberId;
        String jti = stringRedisTemplate.opsForValue().get(memberTokenKey);

        if (jti != null) {
            String refreshTokenKey = REFRESH_TOKEN_PREFIX + jti;
            stringRedisTemplate.delete(refreshTokenKey);
            stringRedisTemplate.delete(memberTokenKey);
            log.info("회원의 모든 Refresh Token 삭제 완료: memberId={}, jti={}", memberId, jti);
        }
    }
}

