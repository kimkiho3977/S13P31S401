package com.s401.moas.auth.controller.request;

public record LoginRequest(
        String idToken,
        String walletAddress // TODO: 지갑 주소 같이 받아와야할듯
) {}