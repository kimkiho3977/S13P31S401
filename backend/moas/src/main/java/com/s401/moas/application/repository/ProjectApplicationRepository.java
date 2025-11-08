package com.s401.moas.application.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.s401.moas.application.domain.ApplicationStatus;
import com.s401.moas.application.domain.ProjectApplication;

public interface ProjectApplicationRepository extends JpaRepository<ProjectApplication, Long> {
    /**
     * 특정 프로젝트 직무에 특정 회원이 이미 지원했는지 (삭제되지 않은 지원서 기준) 확인합니다.
     * 중복 지원을 방지하기 위해 사용됩니다.
     *
     * @param projectPositionId 프로젝트 직무 ID
     * @param memberId          회원 ID
     * @return 존재하면 true, 그렇지 않으면 false
     */
    boolean existsByProjectPositionIdAndMemberIdAndDeletedAtIsNull(Integer projectPositionId, Integer memberId);

    /**
     * 특정 프로젝트 직무에 삭제되지 않은 특정 상태의 지원서가 있는지 확인합니다.
     * 포지션 삭제 가능 여부를 확인하기 위해 사용됩니다.
     * PENDING, OFFERED 상태의 지원서가 있으면 삭제 불가능합니다.
     *
     * @param projectPositionId 프로젝트 직무 ID
     * @param statuses          확인할 지원서 상태 목록
     * @return 해당 상태의 지원서가 존재하면 true, 그렇지 않으면 false
     */
    boolean existsByProjectPositionIdAndStatusInAndDeletedAtIsNull(Integer projectPositionId,
            List<ApplicationStatus> statuses);

    /**
     * 삭제되지 않은 지원서 중에서 ID로 조회합니다.
     * 지원 취소(Soft Delete) 로직에서 사용됩니다.
     *
     * @param applicationId 조회할 지원서의 ID
     * @return Optional<ProjectApplication>
     */
    Optional<ProjectApplication> findByIdAndDeletedAtIsNull(Long applicationId);

    /**
     * 계약서 ID로 지원서를 조회합니다.
     * 계약 상태에 따른 지원서 상태를 변경하는 로직에서 사용합니다.
     * 
     * @param contractId 계약서 ID
     * @return Optional<ProjectApplication>
     */
    Optional<ProjectApplication> findByContractId(Long contractId);

    /**
     * 특정 회원이 채용 제안을 받은 지원서가 있는지 확인합니다.
     * 탈퇴 시 제한 조건 확인에 사용됩니다.
     *
     * @param memberId 회원 ID
     * @param status   지원 상태 (OFFERED)
     * @return 제안받은 지원서가 있으면 true, 없으면 false
     */
    boolean existsByMemberIdAndStatusAndDeletedAtIsNull(Integer memberId, ApplicationStatus status);

    /**
     * 특정 회원의 삭제되지 않은 모든 지원서를 조회합니다.
     * 탈퇴 시 지원서 삭제에 사용됩니다.
     *
     * @param memberId 회원 ID
     * @return 해당 회원의 삭제되지 않은 지원서 목록
     */
    List<ProjectApplication> findByMemberIdAndDeletedAtIsNull(Integer memberId);

    /**
     * 특정 회원의 삭제되지 않은 PENDING 상태 지원서 수를 반환합니다.
     */
    int countByMemberIdAndStatusAndDeletedAtIsNull(Integer memberId, ApplicationStatus status);
}
