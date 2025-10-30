package com.s401.moas.contract.domain;

public enum ContractStatus {
    PENDING,                // 아티스트 서명 대기중
    DECLINED,               // 아티스트가 거절
    WITHDRAWN,              // 리더가 제안 철회
    WAITING_FOR_PAYMENT,    // 양측 서명 완료, 리더 결제 대기중
    PAID,                   // 결제 완료
    COMPLETED,              // 계약 이행 완료
    CANCELED,               // 계약 파기
    CANCELLATION_REQUESTED  // 파기 요청됨
}