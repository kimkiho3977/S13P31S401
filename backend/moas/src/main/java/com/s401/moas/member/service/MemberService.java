package com.s401.moas.member.service;

import com.s401.moas.application.repository.ProjectApplicationRepository;
import com.s401.moas.auth.service.dto.Web3AuthMemberDto;
import com.s401.moas.contract.domain.ContractStatus;
import com.s401.moas.contract.repository.ContractRepository;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.domain.MemberRole;
import com.s401.moas.member.domain.OAuthProvider;
import com.s401.moas.member.exception.MemberException;
import com.s401.moas.member.repository.MemberRepository;
import com.s401.moas.member.service.dto.MemberUpsertResultDto;
import com.s401.moas.member.service.dto.NicknameCheckResultDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;
    private final ContractRepository contractRepository;
    private final ProjectApplicationRepository projectApplicationRepository;
    
    // 진행중인 계약 상태 목록 (탈퇴 제한 조건)
    private static final List<ContractStatus> ONGOING_CONTRACT_STATUSES = Arrays.asList(
            ContractStatus.PENDING,
            ContractStatus.PAYMENT_PENDING,
            ContractStatus.PAYMENT_COMPLETED,
            ContractStatus.CANCELLATION_REQUESTED
    );

    @Transactional
    public MemberUpsertResultDto upsertWeb3AuthMember(Web3AuthMemberDto info) {
        OAuthProvider provider = toProviderEnum(info.getProvider());
        String providerId = info.getProviderId();

        return memberRepository.findByProviderAndProviderId(provider, providerId)
                .map(member -> MemberUpsertResultDto.builder()
                        .memberId(member.getId())
                        .isNewUser(false)
                        .build())
                .orElseGet(() -> {
                    Member created = Member.builder()
                            .nickname(generateDefaultNickname())
                            .provider(provider)
                            .providerId(providerId)
                            .walletAddress(info.getWalletAddress())
                            .role(MemberRole.PENDING)
                            .build();
                    Member saved = memberRepository.save(created);
                    return MemberUpsertResultDto.builder()
                            .memberId(saved.getId())
                            .isNewUser(true)
                            .build();
                });
    }

    private OAuthProvider toProviderEnum(String provider) {
        if (provider == null) return OAuthProvider.GOOGLE; // 기본값 임시
        String p = provider.trim().toUpperCase();
        if (p.contains("KAKAO")) return OAuthProvider.KAKAO;
        return OAuthProvider.GOOGLE;
    }

    private String generateDefaultNickname() {
        return "member-" + System.currentTimeMillis();
    }

    /**
     * 회원 공개 프로필 조회
     * DB 조회 후 검증: 미존재/비공개(PENDING)/탈퇴/형식 은닉 처리
     *
     * @param memberId 회원 ID (양수, 컨트롤러에서 이미 검증됨)
     * @return 공개 프로필 정보
     * @throws MemberException 회원이 없거나 PENDING 상태인 경우 (404)
     */
    @Transactional(readOnly = true)
    public Member getPublicProfile(Integer memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> {
                    log.debug("존재하지 않는 회원 프로필 조회 시도: memberId={}", memberId);
                    return MemberException.memberNotFound();
                });

        // PENDING 상태인 회원은 프로필 조회 불가 (형식 은닉 처리)
        if (member.getRole() == MemberRole.PENDING) {
            log.debug("PENDING 상태 회원 프로필 조회 시도 (형식 은닉): memberId={}", memberId);
            throw MemberException.memberNotFound();
        }

        // 탈퇴 회원 처리 (deletedAt이 null이 아니면)
        if (member.getDeletedAt() != null) {
            log.debug("탈퇴한 회원 프로필 조회 시도: memberId={}", memberId);
            throw MemberException.memberNotFound();
        }

        return member;
    }

    /**
     * 닉네임 중복 체크
     * 닉네임 형식 검증 및 중복 여부 확인
     *
     * @param nickname 조회할 닉네임
     * @return 닉네임 사용 가능 여부 (true: 사용 가능, false: 중복됨) 및 검증된 닉네임
     * @throws MemberException 닉네임 형식 오류 시 (400)
     */
    @Transactional(readOnly = true)
    public NicknameCheckResultDto checkNicknameExists(String nickname) {
        // 닉네임 형식 검증 (DB 조회 전 검증)
        if (nickname == null || nickname.isBlank()) {
            log.warn("빈 닉네임으로 중복 체크 시도");
            throw MemberException.invalidMemberIdFormat();
        }

        String trimmedNickname = nickname.trim();
        if (trimmedNickname.length() > 50) {
            log.warn("닉네임 길이 초과: nickname={}, length={}", trimmedNickname, trimmedNickname.length());
            throw MemberException.invalidMemberIdFormat();
        }

        // 닉네임 중복 체크
        boolean exists = memberRepository.existsByNickname(trimmedNickname);
        boolean available = !exists; // exists의 반대값: true면 사용 가능
        
        log.debug("닉네임 중복 체크: nickname={}, available={}", trimmedNickname, available);
        
        return NicknameCheckResultDto.builder()
                .nickname(trimmedNickname)
                .available(available)
                .build();
    }
}
