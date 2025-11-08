package com.s401.moas.project.repository;

import com.s401.moas.project.domain.ProjectPosition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProjectPositionRepository extends JpaRepository<ProjectPosition, Long> {
    /**
     * 삭제되지 않은 포지션 조회
     */
    Optional<ProjectPosition> findByIdAndDeletedAtIsNull(Long id);
}
