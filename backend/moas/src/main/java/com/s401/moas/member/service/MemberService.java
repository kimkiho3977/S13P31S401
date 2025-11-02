package com.s401.moas.member.service;

import com.s401.moas.auth.service.dto.Web3AuthMemberDto;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.domain.MemberRole;
import com.s401.moas.member.domain.OAuthProvider;
import com.s401.moas.member.repository.MemberRepository;
import com.s401.moas.member.service.dto.MemberUpsertResultDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;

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
}
