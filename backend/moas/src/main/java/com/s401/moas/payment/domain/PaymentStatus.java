package com.s401.moas.payment.domain;

public enum PaymentStatus {
    PENDING,   // 처리 대기 (예: 정산 지급 대기)
    COMPLETED, // 처리 완료
    FAILED     // 처리 실패
}