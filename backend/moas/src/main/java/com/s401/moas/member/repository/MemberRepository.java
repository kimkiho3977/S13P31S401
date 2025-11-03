package com.s401.moas.member.repository;

import com.s401.moas.member.domain.Member;
import com.s401.moas.member.domain.OAuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MemberRepository extends JpaRepository<Member, Integer> {
    Optional<Member> findByProviderAndProviderId(OAuthProvider provider, String providerId);
}
