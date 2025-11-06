package com.s401.moas.project.repository;

import com.s401.moas.project.domain.ProjectPosition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProjectPositionRepository extends JpaRepository<ProjectPosition, Long> {
}
