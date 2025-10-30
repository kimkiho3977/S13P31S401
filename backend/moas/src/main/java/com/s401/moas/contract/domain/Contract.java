package com.s401.moas.contract.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "contract")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Contract {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "project_id", nullable = false)
    private Integer projectId;

    @Column(name = "leader_member_id", nullable = false)
    private Integer leaderMemberId;

    @Column(name = "artist_member_id", nullable = false)
    private Integer artistMemberId;

    @Column(length = 100, nullable = false)
    private String title;

    @Lob // TEXT 타입 매핑
    private String description;

    @Column(name = "start_at", nullable = false)
    private LocalDateTime startAt;

    @Column(name = "end_at", nullable = false)
    private LocalDateTime endAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ContractStatus status;

    @Column(name = "total_amount", nullable = false)
    private Long totalAmount;

    @Column(name = "applied_fee_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal appliedFeeRate;

    @Column(name = "leader_signature", length = 132)
    private String leaderSignature;

    @Column(name = "artist_signature", length = 132)
    private String artistSignature;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Builder
    public Contract(Integer projectId, Integer leaderMemberId, Integer artistMemberId, String title, String description, LocalDateTime startAt, LocalDateTime endAt, Long totalAmount, BigDecimal appliedFeeRate) {
        this.projectId = projectId;
        this.leaderMemberId = leaderMemberId;
        this.artistMemberId = artistMemberId;
        this.title = title;
        this.description = description;
        this.startAt = startAt;
        this.endAt = endAt;
        this.totalAmount = totalAmount;
        this.appliedFeeRate = appliedFeeRate;
        this.status = ContractStatus.PENDING; // 초기 상태는 PENDING
        this.createdAt = LocalDateTime.now();
    }
}