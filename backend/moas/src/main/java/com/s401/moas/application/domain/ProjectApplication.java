package com.s401.moas.application.domain;

import com.s401.moas.application.exception.ApplicationException;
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

    /**
     * 지원을 취소합니다. (Soft Delete)
     * 지원서의 상태가 PENDING일 때만 취소할 수 있습니다.
     */
    public void cancel() {
        // 409 Conflict 조건: PENDING 상태가 아니면 취소 불가
        if (this.status != ApplicationStatus.PENDING) {
            throw ApplicationException.cannotCancelNotPending();
        }

        // 이미 취소된 지원서인지 확인하는 로직 (서비스 계층에서도 확인)
        if (this.deletedAt != null) {
            return;
        }
        this.deletedAt = LocalDateTime.now();
    }

    /**
     * 프로젝트 리더가 지원을 거절합니다.
     * 지원서의 상태가 PENDING일 때만 거절할 수 있습니다.
     */
    public void reject() {
        // 409 Conflict 조건: PENDING 상태가 아니면 처리 불가
        if (this.status != ApplicationStatus.PENDING) {
            throw ApplicationException.cannotProcessNotPending();
        }
        this.status = ApplicationStatus.REJECTED;
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * 프로젝트 리더가 채용을 제안합니다.
     * 지원서의 상태가 PENDING일 때만 제안할 수 있습니다.
     */
    public void offer() {
        // 409 Conflict 조건: PENDING 상태가 아니면 처리 불가
        if (this.status != ApplicationStatus.PENDING) {
            throw ApplicationException.cannotProcessNotPending();
        }
        this.status = ApplicationStatus.OFFERED;
        this.updatedAt = LocalDateTime.now();
    }
}