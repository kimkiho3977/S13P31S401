package com.s401.moas.contract.repository;

import com.s401.moas.contract.domain.ActionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * ActionLog 엔티티에 대한 데이터 접근 리포지토리입니다.
 * NOTE: 현재는 Contract 도메인에서만 사용되어 임시로 이 패키지에 위치합니다.
 */
@Repository
public interface ActionLogRepository extends JpaRepository<ActionLog, Long> {
    Optional<ActionLog> findTopByRelatedIdAndActionTypeOrderByCreatedAtDesc(Long relatedId, String actionType);
}