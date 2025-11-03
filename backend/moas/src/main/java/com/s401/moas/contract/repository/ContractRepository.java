package com.s401.moas.contract.repository;

import com.s401.moas.contract.domain.Contract;
import com.s401.moas.contract.domain.ContractStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContractRepository extends JpaRepository<Contract, Long> {
    /**
     * 특정 회원이 진행중인 계약이 있는지 확인합니다.
     * 리더 또는 아티스트로 참여한 계약 중 진행중 상태인 계약을 확인합니다.
     * 
     * 진행중 상태: PENDING, WAITING_FOR_PAYMENT, PAID, CANCELLATION_REQUESTED
     * 
     * @param memberId 회원 ID
     * @param statuses 진행중인 계약 상태 목록
     * @return 진행중인 계약이 있으면 true, 없으면 false
     */
    boolean existsByLeaderMemberIdAndStatusIn(Integer memberId, List<ContractStatus> statuses);
    
    boolean existsByArtistMemberIdAndStatusIn(Integer memberId, List<ContractStatus> statuses);
}