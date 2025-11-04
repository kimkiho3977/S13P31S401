package com.s401.moas.member.controller;

import com.s401.moas.global.security.SecurityUtil;
import com.s401.moas.member.controller.response.DeleteMemberResponse;
import com.s401.moas.member.controller.response.MemberPublicProfileResponse;
import com.s401.moas.member.controller.response.ArtistMyProfileResponse;
import com.s401.moas.member.controller.response.LeaderMyProfileResponse;
import com.s401.moas.member.controller.response.NicknameExistsResponse;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.domain.MemberRole;
import com.s401.moas.member.exception.MemberException;
import com.s401.moas.member.service.MemberService;
import com.s401.moas.member.service.dto.LeaderMyProfileDto;
import com.s401.moas.member.service.dto.NicknameCheckResultDto;
import com.s401.moas.member.service.dto.ArtistMyProfileDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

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

    /**
     * 닉네임 중복 조회
     * 인증 없이도 접근 가능
     * 닉네임 형식 오류 시 400 반환
     *
     * @param nickname 조회할 닉네임 (필수, 1-50자)
     * @return 닉네임 중복 여부
     */
    @GetMapping("/nickname/exists")
    public ResponseEntity<NicknameExistsResponse> checkNicknameExists(
            @RequestParam String nickname) {
        log.info("닉네임 중복 조회 요청: nickname={}", nickname);

        NicknameCheckResultDto result = memberService.checkNicknameExists(nickname);

        NicknameExistsResponse response = NicknameExistsResponse.builder()
                .available(result.isAvailable())
                .nickname(result.getNickname())
                .build();

        log.info("닉네임 중복 조회 완료: nickname={}, available={}", result.getNickname(), result.isAvailable());

        return ResponseEntity.ok(response);
    }

    /**
     * 회원 탈퇴 (Soft Delete)
     * 인증이 필요하며, 본인만 탈퇴할 수 있습니다.
     * 탈퇴 시 deletedAt 필드가 현재 시각으로 설정됩니다.
     *
     * @return 탈퇴한 회원 정보
     */
    @DeleteMapping("/me")
    public ResponseEntity<DeleteMemberResponse> deleteMember() {
        log.info("회원 탈퇴 요청");

        // 인증된 사용자의 memberId 추출
        Integer memberId = SecurityUtil.getCurrentMemberId();

        LocalDateTime deletedAt = memberService.deleteMember(memberId);

        DeleteMemberResponse response = DeleteMemberResponse.builder()
                .memberId(memberId)
                .deletedAt(deletedAt)
                .build();

        log.info("회원 탈퇴 성공: memberId={}, deletedAt={}", memberId, deletedAt);

        return ResponseEntity.ok(response);
    }

    /**
     * 마이페이지 조회
     * 인증된 사용자의 프로필 및 요약 정보를 반환합니다.
     */
    @GetMapping("/me")
    public ResponseEntity<?> getMyProfile() {
        Integer memberId = SecurityUtil.getCurrentMemberId();
        Authentication authentication = SecurityUtil.getAuthentication();
        String role = authentication.getAuthorities().stream()
                .findFirst()
                .map(a -> a.getAuthority())
                .orElse("");

        if ("LEADER".equals(role)) {
            LeaderMyProfileDto dto = memberService.getLeaderMyProfile(memberId);
            return ResponseEntity.ok(LeaderMyProfileResponse.from(dto));
        } else if ("ARTIST".equals(role)) {
            ArtistMyProfileDto dto = memberService.getArtistMyProfile(memberId);
            return ResponseEntity.ok(ArtistMyProfileResponse.from(dto));
        } else {
            throw MemberException.invalidMemberRole();
        }
    }
}

