package com.s401.moas.contract.controller.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class AdminCancelApproveRequest {
    private String adminMemo;
    private Long settlementAmountToArtist; // 아티스트에게 지급할 금액
}