package com.s401.moas.application.repository;

import com.s401.moas.application.domain.ProjectApplication;
import org.springframework.data.jpa.repository.JpaRepository;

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
}
