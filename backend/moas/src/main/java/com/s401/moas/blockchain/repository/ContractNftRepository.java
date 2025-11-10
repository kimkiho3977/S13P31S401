package com.s401.moas.blockchain.repository;

import com.s401.moas.blockchain.domain.ContractNft;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContractNftRepository extends JpaRepository<ContractNft, Long> {
    List<ContractNft> findByContractId(Long contractId);

    /**
     * 계약 ID와 소유자 회원 ID로 소각되지 않은 NFT 정보를 조회합니다.
     * @param contractId 계약 ID (온체인의 Token ID와 동일)
     * @param ownerMemberId 소유자 회원 ID
     * @return Optional<ContractNft>
     */
    Optional<ContractNft> findByContractIdAndOwnerMemberIdAndDeletedAtIsNull(Long contractId, Integer ownerMemberId);
}