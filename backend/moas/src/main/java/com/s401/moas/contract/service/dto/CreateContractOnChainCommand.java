// com/s401/moas/contract/application/dto/CreateContractOnChainCommand.java
package com.s401.moas.contract.service.dto;

public record CreateContractOnChainCommand(
        String leaderAddress,
        String artistAddress,
        String tokenUri,
        byte[] sigLeader,
        byte[] sigArtist
) {
}