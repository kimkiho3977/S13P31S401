package com.s401.moas.application.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "project_application")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ProjectApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "project_position_id", nullable = false)
    private Integer projectPositionId; // INT UNSIGNED -> Integer

    @Column(name = "member_id", nullable = false)
    private Integer memberId; // INT UNSIGNED -> Integer

    @Column(name = "portfolio_id", nullable = false)
    private Long portfolioId; // BIGINT UNSIGNED -> Long

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApplicationStatus status;

    @Column(length = 100)
    private String message;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Builder
    public ProjectApplication(Integer projectPositionId, Integer memberId, Long portfolioId, String message) {
        this.projectPositionId = projectPositionId;
        this.memberId = memberId;
        this.portfolioId = portfolioId;
        this.message = message;
        this.status = ApplicationStatus.PENDING;
        this.createdAt = LocalDateTime.now();
    }
}