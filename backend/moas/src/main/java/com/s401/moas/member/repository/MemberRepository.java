package com.s401.moas.member.repository;

import com.s401.moas.member.domain.Member;
import com.s401.moas.member.domain.OAuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MemberRepository extends JpaRepository<Member, Integer> {
    Optional<Member> findByProviderAndProviderId(OAuthProvider provider, String providerId);
    
    /**
     * 닉네임으로 회원 조회 (중복 체크용)
     * 탈퇴 회원도 포함하여 조회 (닉네임은 중복될 수 없으므로)
     */
    boolean existsByNickname(String nickname);

    /**
     * ID로 탈퇴하지 않은 회원을 조회합니다.
     * @param memberId 회원 ID
     * @return Optional<Member>
     */
    Optional<Member> findByIdAndDeletedAtIsNull(Integer memberId);
}
