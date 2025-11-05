package com.s401.moas.payment.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_id", nullable = false)
    private String orderId; // contractId -> orderId로 변경

    @Column(name = "member_id", nullable = false)
    private Integer memberId;

    @Column(nullable = false)
    private Long amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentType type;


    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status; // 거래 상태 (정산 지급 상태)

    @Column(name = "completed_at")
    private LocalDateTime completedAt; // 거래 완료(지급 완료) 일시


    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    @Builder
    public Payment(String orderId, Integer memberId, Long amount, PaymentType type, PaymentStatus status, LocalDateTime completedAt) {
        this.orderId = orderId;
        this.memberId = memberId;
        this.amount = amount;
        this.type = type;
        this.status = status;
        this.completedAt = completedAt;
    }
}