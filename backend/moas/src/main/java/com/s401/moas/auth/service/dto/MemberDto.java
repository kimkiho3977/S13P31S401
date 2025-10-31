package com.s401.moas.auth.service.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class MemberDto {
    private final Long memberId;
    private final String username;
    private final String role;
    private final String name;
    private final String email;
    private final String nickname;
    private final String profileUrl;
    private final String provider;
    private final String providerId;
    private final String identificationUrl;

    // JWT 인증용 - 기본 정보만으로 생성
    public static MemberDto of(Long memberId, String username, String role) {
        return MemberDto.builder()
                .memberId(memberId)
                .username(username)
                .role(role)
                .build();
    }
}
