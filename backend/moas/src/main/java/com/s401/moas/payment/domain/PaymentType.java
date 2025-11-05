package com.s401.moas.payment.domain;

public enum PaymentType {
    PAYMENT,     // 리더의 계약금 결제
    SETTLEMENT,  // 아티스트에게 수익금 정산
    FEE          // 플랫폼 수수료
}