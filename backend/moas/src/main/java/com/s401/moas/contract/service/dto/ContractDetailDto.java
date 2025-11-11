package com.s401.moas.contract.service.dto;

import com.s401.moas.contract.domain.ContractStatus;
import lombok.Builder;
import lombok.Getter;
import java.time.LocalDateTime;

@Getter
@Builder(toBuilder = true)
public class ContractDetailDto {
    // Contract 정보
    private Long contractId;
    private String title;
    private String description;
    private String leaderSignature;
    private String artistSignature;
    private LocalDateTime startAt;
    private LocalDateTime endAt;
    private Long totalAmount;
    private ContractStatus status;
    private LocalDateTime createdAt;

    // Project 정보
    private Integer projectId;
    private String projectTitle;

    // Leader 정보
    private Integer leaderId;
    private String leaderNickname;

    // Artist 정보
    private Integer artistId;
    private String artistNickname;

    private Long projectPositionId;
    private String positionName;
    private String categoryName;

    // NFT 정보 (Nullable)
    private String onchainStatus;
    private String nftTokenId;
    private String nftMintTxHash;
    private String nftExplorerUrl;
}