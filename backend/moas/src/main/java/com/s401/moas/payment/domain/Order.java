package com.s401.moas.payment.domain;

import com.s401.moas.global.domain.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "`order`")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Order extends BaseTimeEntity {

    @Id
    @Column(length = 64)
    private String id; // 주문 ID (merchant_uid)

    @Column(name = "contract_id", nullable = false, unique = true) // 한 계약당 하나의 주문
    private Long contractId;

    @Column(name = "member_id", nullable = false)
    private Integer memberId; // 결제자 회원 ID

    @Column(nullable = false)
    private Long amount; // 결제 요청 금액

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrderStatus status;

    @Column(name = "payment_key", length = 200)
    private String paymentKey; // 토스페이먼츠 결제 KEY

    @Builder
    public Order(String id, Long contractId, Integer memberId, Long amount) {
        this.id = id;
        this.contractId = contractId;
        this.memberId = memberId;
        this.amount = amount;
        this.status = OrderStatus.PENDING;
    }

    public void setPaymentSuccess(String paymentKey) {
        if (this.status != OrderStatus.PENDING) {
            throw new IllegalStateException("이미 처리된 주문입니다.");
        }
        this.paymentKey = paymentKey;
        this.status = OrderStatus.PAID;
    }

    public void setPaymentFailure() {
        if (this.status != OrderStatus.PENDING) {
            return; // 이미 처리된 주문의 상태를 FAILED로 덮어쓰지 않음
        }
        this.status = OrderStatus.FAILED;
    }
}