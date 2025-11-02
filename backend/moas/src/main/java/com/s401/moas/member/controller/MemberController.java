package com.s401.moas.member.controller;

import com.s401.moas.member.controller.response.MemberPublicProfileResponse;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.exception.MemberException;
import com.s401.moas.member.service.MemberService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * 회원 관리 API 컨트롤러
 */
@Slf4j
@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    /**
     * 타인 공개 프로필 조회
     * 인증 없이도 접근 가능
     * PENDING 상태 회원은 404 반환
     *
     * @param memberId 회원 ID (양수여야 함)
     * @return 공개 프로필 정보
     */
    @GetMapping("/{memberId}")
    public ResponseEntity<MemberPublicProfileResponse> getPublicProfile(@PathVariable Integer memberId) {
        log.info("공개 프로필 조회 요청: memberId={}", memberId);

        // 경로 파라미터 형식 검증 (DB 조회 전 검증)
        if (memberId == null || memberId <= 0) {
            log.warn("잘못된 memberId 형식: memberId={}", memberId);
            throw MemberException.invalidMemberIdFormat();
        }

        Member member = memberService.getPublicProfile(memberId);

        MemberPublicProfileResponse response = MemberPublicProfileResponse.builder()
                .memberId(member.getId())
                .nickname(member.getNickname())
                .profileImageUrl(member.getProfileImageUrl())
                .role(member.getRole().name()) // LEADER 또는 ARTIST
                .averageRating(0.0) // TODO: Review 엔티티 추가 후 평균 평점 계산
                .reviewCount(0) // TODO: Review 엔티티 추가 후 리뷰 수 계산
                .build();

        log.info("공개 프로필 조회 성공: memberId={}, role={}", memberId, member.getRole());

        return ResponseEntity.ok(response);
    }
}

