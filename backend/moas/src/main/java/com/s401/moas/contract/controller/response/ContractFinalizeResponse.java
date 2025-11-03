package com.s401.moas.contract.controller.response;

import com.s401.moas.contract.service.dto.ContractFinalizeResponseDto;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ContractFinalizeResponse {
    private final Long contractId;
    private final String status;
    private final PaymentInfo paymentInfo;

    @Getter
    @Builder
    public static class PaymentInfo {
        private final String pgRedirectUrl;
        private final String orderId;
    }

    public static ContractFinalizeResponse from(ContractFinalizeResponseDto dto) {
        PaymentInfo paymentInfo = PaymentInfo.builder()
                .pgRedirectUrl(dto.getPaymentInfo().getPgRedirectUrl())
                .orderId(dto.getPaymentInfo().getOrderId())
                .build();

        return ContractFinalizeResponse.builder()
                .contractId(dto.getContractId())
                .status(dto.getStatus().name())
                .paymentInfo(paymentInfo)
                .build();
    }
}