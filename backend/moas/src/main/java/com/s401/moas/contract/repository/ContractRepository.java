package com.s401.moas.contract.repository;

import com.s401.moas.contract.domain.Contract;
import com.s401.moas.contract.domain.ContractStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContractRepository extends JpaRepository<Contract, Long> {
    /**
     * 특정 회원이 리더로 참여한 진행중인 계약이 있는지 확인합니다.
     * 인덱스 활용을 위해 리더와 아티스트를 분리합니다.
     * 
     * 진행중 상태: ARTIST_SIGNED, PAYMENT_PENDING, PAYMENT_COMPLETED, CANCELLATION_REQUESTED
     * 
     * @param memberId 회원 ID
     * @param statuses 진행중인 계약 상태 목록
     * @return 진행중인 계약이 있으면 true, 없으면 false
     */
    boolean existsByLeaderMemberIdAndStatusIn(Integer memberId, List<ContractStatus> statuses);
    
    /**
     * 특정 회원이 아티스트로 참여한 진행중인 계약이 있는지 확인합니다.
     * 인덱스 활용을 위해 리더와 아티스트를 분리합니다.
     * 
     * @param memberId 회원 ID
     * @param statuses 진행중인 계약 상태 목록
     * @return 진행중인 계약이 있으면 true, 없으면 false
     */
    boolean existsByArtistMemberIdAndStatusIn(Integer memberId, List<ContractStatus> statuses);

    /**
     * 특정 회원이 리더로 참여한 계약 개수를 반환합니다.
     */
    int countByLeaderMemberIdAndStatusIn(Integer memberId, List<ContractStatus> statuses);

    /**
     * 특정 회원이 아티스트로 참여한 계약 개수를 반환합니다.
     */
    int countByArtistMemberIdAndStatusIn(Integer memberId, List<ContractStatus> statuses);

    /**
     * 특정 회원이 리더로 참여한 계약을 조회합니다.
     * 인덱스 활용을 위해 리더와 아티스트를 분리합니다.
     * 
     * @param memberId 회원 ID
     * @param statuses 조회할 계약 상태 목록
     * @return 해당 회원이 리더로 참여한 계약 목록
     */
    List<Contract> findByLeaderMemberIdAndStatusIn(Integer memberId, List<ContractStatus> statuses);

    /**
     * 특정 회원이 아티스트로 참여한 계약을 조회합니다.
     * 인덱스 활용을 위해 리더와 아티스트를 분리합니다.
     * 
     * @param memberId 회원 ID
     * @param statuses 조회할 계약 상태 목록
     * @return 해당 회원이 아티스트로 참여한 계약 목록
     */
    List<Contract> findByArtistMemberIdAndStatusIn(Integer memberId, List<ContractStatus> statuses);
}