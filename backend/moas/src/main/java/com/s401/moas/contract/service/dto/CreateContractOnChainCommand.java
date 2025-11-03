package com.s401.moas.contract.service.dto;

import java.math.BigInteger;

public record CreateContractOnChainCommand(
        BigInteger tokenId,
        String title,

        String leaderAddress,
        String artistAddress,

        BigInteger totalAmount,
        String startsAt,
        String endsAt,

        String tokenUri,
        byte[] sigLeader,
        byte[] sigArtist
) {
}