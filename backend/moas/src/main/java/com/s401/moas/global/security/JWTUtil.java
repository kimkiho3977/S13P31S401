package com.s401.moas.global.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Slf4j
@Component
public class JWTUtil {
    private final SecretKey key;
    private final JwtParser parser;
    private final long accessTtlMs;
    private final long refreshTtlMs;

    public JWTUtil(@Value("${spring.jwt.secret}") String secret, @Value("${spring.jwt.access.expires-ms}") long accessTtlMs, @Value("${spring.jwt.refresh.expires-ms}") long refreshTtlMs) {
        // 키 생성, 키 알고리즘은 HS256
        this.key = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), Jwts.SIG.HS256.key().build().getAlgorithm());
        this.parser = Jwts.parser().verifyWith(key).build();
        this.accessTtlMs = accessTtlMs;
        this.refreshTtlMs = refreshTtlMs;
    }

    public String createAccessToken(Long memberId, String role) {
        long now = System.currentTimeMillis();
        String jwt = Jwts.builder().claim("memberId", memberId).claim("role", role).issuedAt(new Date(now)).expiration(new Date(now + accessTtlMs)).signWith(key).compact();
        log.info("Created Access Token. memberId: {}, role: {}", memberId, role);
        return jwt;
    }

    public String createRefreshToken(Long memberId, String jti) {
        long now = System.currentTimeMillis();
        String jwt = Jwts.builder().claim("memberId", memberId).id(jti)                                    // 회전/재사용 탐지
                .issuedAt(new Date(now)).expiration(new Date(now + refreshTtlMs)).signWith(key).compact();
        log.info("Created Refresh Token. memberId: {}, jti: {}", memberId, jti);
        return jwt;
    }

    public Long getMemberId(String token) {
        return parse(token).get("memberId", Long.class);
    }

    public String getRole(String token) {
        return parse(token).get("role", String.class);
    }

    public String getType(String token) {
        return parse(token).get("typ", String.class);
    }

    public String getSubject(String token) {
        return parse(token).getSubject();
    }

    public String getJti(String token) {
        return parse(token).getId();
    }

    public boolean isExpired(String token) {
        return parse(token).getExpiration().before(new Date());
    }

    // 내부 파서
    private Claims parse(String token) {
        return parser.parseSignedClaims(token).getPayload();
    }
}
