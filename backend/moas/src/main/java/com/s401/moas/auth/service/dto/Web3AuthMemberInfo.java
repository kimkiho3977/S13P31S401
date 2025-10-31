package com.s401.moas.auth.service.dto;

public record Web3AuthMemberInfo(
        String memberExternalId,
        String provider,
        String walletAddress
) {}


